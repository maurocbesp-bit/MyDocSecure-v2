import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import {
  getDb,
  documents,
  documentVersions,
  notifications,
  companies,
  caseItems,
} from "@mydocsecure/database";
import { PLANS } from "@mydocsecure/shared";
import { getPortalContext } from "@/server/portal";
import { storeFile, validateUpload } from "@/server/storage";
import { logAudit } from "@/server/audit";

export const runtime = "nodejs";
export const maxDuration = 60;

// Upload do cliente pelo portal sem senha (docs/07-STORAGE):
// valida token → valida tipo/tamanho → storage → metadados → auditoria
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const token = String(formData.get("token") ?? "");
    const caseItemId = String(formData.get("caseItemId") ?? "") || null;
    const file = formData.get("file");

    const ctx = await getPortalContext(token);
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }

    const db = await getDb();
    const plan = PLANS[(ctx.company.plan as keyof typeof PLANS) ?? "basic"] ?? PLANS.basic;

    const validation = validateUpload(file, plan.maxFileMb);
    if (!validation.ok) {
      return NextResponse.json(
        { ok: false, error: validation.reason, maxFileMb: plan.maxFileMb },
        { status: 422 }
      );
    }

    // O item deve pertencer ao mesmo caso/tenant do token
    if (caseItemId) {
      const [item] = await db
        .select({ id: caseItems.id })
        .from(caseItems)
        .where(and(eq(caseItems.id, caseItemId), eq(caseItems.companyId, ctx.company.id), eq(caseItems.caseId, ctx.caseData.id)))
        .limit(1);
      if (!item) {
        return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
      }
    }

    const stored = await storeFile(ctx.company.id, ctx.client.id, ctx.caseData.id, file);

    // Versionamento sem sobrescrita (docs/04-DOCUMENTS)
    let version = 1;
    if (caseItemId) {
      const existing = await db
        .select({ id: documents.id, version: documents.version })
        .from(documents)
        .where(and(eq(documents.companyId, ctx.company.id), eq(documents.caseItemId, caseItemId)))
        .limit(1);
      if (existing[0]) version = existing[0].version + 1;
    }

    const [created] = await db
      .insert(documents)
      .values({
        companyId: ctx.company.id,
        caseId: ctx.caseData.id,
        caseItemId,
        clientId: ctx.client.id,
        originalName: file.name,
        storagePath: stored.storagePath,
        mimeType: file.type,
        size: stored.size,
        status: "sent",
        version,
        uploadedByType: "client",
        uploadedByName: ctx.client.name,
      })
      .returning();

    await db.insert(documentVersions).values({
      documentId: created.id,
      version,
      storagePath: stored.storagePath,
      size: stored.size,
      mimeType: file.type,
      createdByName: ctx.client.name,
    });

    await db
      .update(companies)
      .set({ storageUsedBytes: ctx.company.storageUsedBytes + stored.size })
      .where(eq(companies.id, ctx.company.id));

    await db.insert(notifications).values({
      companyId: ctx.company.id,
      type: "document_uploaded",
      title: `${ctx.client.name} — ${file.name}`,
      body: ctx.caseData.title,
      caseId: ctx.caseData.id,
    });

    await logAudit({
      companyId: ctx.company.id,
      actorType: "client",
      actorId: ctx.client.id,
      actorName: ctx.client.name,
      action: "document.uploaded",
      entity: "document",
      entityId: created.id,
      metadata: { originalName: file.name, size: stored.size, version },
    });

    return NextResponse.json({ ok: true, documentId: created.id });
  } catch (err) {
    console.error("portal upload error", err);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
}
