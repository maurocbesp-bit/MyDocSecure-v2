"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import {
  getDb,
  cases,
  caseItems,
  clients,
  documents,
  documentVersions,
  notifications,
  users,
  companies,
} from "@mydocsecure/database";
import {
  caseWizardSchema,
  rejectDocumentSchema,
  CASE_WORKFLOW,
  DOCUMENT_WORKFLOW,
  PLANS,
  type CaseStatus,
  type DocumentStatus,
} from "@mydocsecure/shared";
import { requirePermission, requireCompany, can, requireUser } from "@/server/auth";
import { logAudit } from "@/server/audit";
import { issuePortalToken } from "@/server/portal";
import { storeFile, validateUpload } from "@/server/storage";
import type { ActionResult } from "./clients";

// Criação de caso (wizard de 3 passos — docs/05-DOCUMENT_REQUESTS)
export async function createCaseAction(input: unknown): Promise<ActionResult & { id?: string }> {
  const user = await requirePermission("cases:create");
  const companyId = await requireCompany(user);

  const parsed = caseWizardSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "error.generic" };
  const data = parsed.data;

  const db = await getDb();

  // Cliente existente ou novo — sempre dentro do mesmo tenant
  let clientId = data.clientId;
  if (!clientId && data.newClient) {
    const [dupe] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(and(eq(clients.companyId, companyId), eq(clients.email, data.newClient.email)))
      .limit(1);
    if (dupe) {
      clientId = dupe.id;
    } else {
      const [created] = await db
        .insert(clients)
        .values({
          companyId,
          name: data.newClient.name,
          email: data.newClient.email,
          phone: data.newClient.phone ?? "",
        })
        .returning();
      clientId = created.id;
      await logAudit({
        companyId,
        actorType: "user",
        actorId: user.id,
        actorName: user.name,
        action: "client.created",
        entity: "client",
        entityId: created.id,
        metadata: { name: created.name },
      });
    }
  }
  if (!clientId) return { ok: false, error: "error.generic" };

  const [client] = await db
    .select()
    .from(clients)
    .where(and(eq(clients.id, clientId), eq(clients.companyId, companyId)))
    .limit(1);
  if (!client) return { ok: false, error: "error.generic" };

  const [created] = await db
    .insert(cases)
    .values({
      companyId,
      clientId,
      templateId: data.templateId,
      title: data.title,
      message: data.message ?? "",
      status: "active",
      dueDate: data.dueDate ? new Date(data.dueDate + "T23:59:59Z") : null,
      createdBy: user.id,
      createdByName: user.name,
    })
    .returning();

  await db.insert(caseItems).values(
    data.items.map((title, i) => ({ companyId, caseId: created.id, title, sortOrder: i }))
  );

  const portalToken = await issuePortalToken(companyId, created.id, clientId);

  await db.insert(notifications).values({
    companyId,
    type: "case_created",
    title: data.title,
    body: client.name,
    caseId: created.id,
  });

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "case.created",
    entity: "case",
    entityId: created.id,
    metadata: { title: created.title, clientId, portalPath: `/p/${portalToken}` },
  });

  revalidatePath("/cases");
  return { ok: true, id: created.id };
}

async function getTenantCase(companyId: string, caseId: string) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(cases)
    .where(and(eq(cases.id, caseId), eq(cases.companyId, companyId)))
    .limit(1);
  return row ?? null;
}

// Workflow de caso (docs/06-WORKFLOWS): transições inválidas são rejeitadas
export async function transitionCaseAction(
  caseId: string,
  target: CaseStatus
): Promise<ActionResult> {
  const user = await requirePermission("cases:update");
  const companyId = await requireCompany(user);

  const row = await getTenantCase(companyId, caseId);
  if (!row) return { ok: false, error: "error.notFound" };

  const current = row.status as CaseStatus;
  if (!CASE_WORKFLOW[current]?.includes(target)) {
    return { ok: false, error: "error.generic" };
  }

  const db = await getDb();
  await db
    .update(cases)
    .set({
      status: target,
      updatedAt: new Date(),
      completedAt: target === "completed" ? new Date() : row.completedAt,
      cancelledAt: target === "cancelled" ? new Date() : row.cancelledAt,
    })
    .where(and(eq(cases.id, caseId), eq(cases.companyId, companyId)));

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: `case.${target}`,
    entity: "case",
    entityId: caseId,
    metadata: { from: current, to: target },
  });

  revalidatePath(`/cases/${caseId}`);
  revalidatePath("/cases");
  revalidatePath("/dashboard");
  return { ok: true };
}

// Revisão de documento: aprovar ou pedir novo envio com feedback humanizado
export async function reviewDocumentAction(
  documentId: string,
  decision: "approved" | "rejected",
  reason?: string
): Promise<ActionResult> {
  const user = await requirePermission("cases:update");
  const companyId = await requireCompany(user);

  if (decision === "rejected") {
    const parsed = rejectDocumentSchema.safeParse({ reason });
    if (!parsed.success) return { ok: false, error: "error.generic" };
  }

  const db = await getDb();
  const [doc] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.companyId, companyId)))
    .limit(1);
  if (!doc || doc.deletedAt) return { ok: false, error: "error.notFound" };

  const current = doc.status as DocumentStatus;
  if (!DOCUMENT_WORKFLOW[current]?.includes(decision)) {
    return { ok: false, error: "error.generic" };
  }

  await db
    .update(documents)
    .set({
      status: decision,
      rejectionReason: decision === "rejected" ? reason ?? null : null,
      reviewedByName: user.name,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(and(eq(documents.id, documentId), eq(documents.companyId, companyId)));

  // Notificação ao cliente é registrada (canal e-mail simulado no MVP)
  await db.insert(notifications).values({
    companyId,
    type: decision === "approved" ? "document_approved" : "document_rejected",
    title: doc.originalName,
    body: decision === "rejected" ? reason ?? "" : "",
    channel: "inapp",
    caseId: doc.caseId,
  });

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: decision === "approved" ? "document.approved" : "document.rejected",
    entity: "document",
    entityId: documentId,
    metadata: { originalName: doc.originalName, reason: reason ?? null },
  });

  revalidatePath(`/cases/${doc.caseId}`);
  revalidatePath("/documents");
  revalidatePath("/dashboard");
  return { ok: true };
}

// Eliminação lógica por padrão (docs/04-DOCUMENTS)
export async function archiveDocumentAction(documentId: string): Promise<ActionResult> {
  const user = await requirePermission("documents:delete");
  const companyId = await requireCompany(user);

  const db = await getDb();
  const [doc] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, documentId), eq(documents.companyId, companyId)))
    .limit(1);
  if (!doc) return { ok: false, error: "error.notFound" };

  await db
    .update(documents)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(documents.id, documentId), eq(documents.companyId, companyId)));

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "document.archived",
    entity: "document",
    entityId: documentId,
    metadata: { originalName: doc.originalName },
  });

  revalidatePath(`/cases/${doc.caseId}`);
  revalidatePath("/documents");
  return { ok: true };
}

// Upload interno (equipe anexa documento ao caso)
export async function uploadStaffDocumentAction(formData: FormData): Promise<ActionResult> {
  const user = await requirePermission("documents:upload");
  const companyId = await requireCompany(user);

  const caseId = String(formData.get("caseId") ?? "");
  const caseItemId = String(formData.get("caseItemId") ?? "") || null;
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "error.generic" };

  const row = await getTenantCase(companyId, caseId);
  if (!row) return { ok: false, error: "error.notFound" };

  const db = await getDb();
  const [company] = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
  const plan = PLANS[(company?.plan as keyof typeof PLANS) ?? "basic"] ?? PLANS.basic;

  const validation = validateUpload(file, plan.maxFileMb);
  if (!validation.ok) return { ok: false, error: "error.generic" };

  const stored = await storeFile(companyId, row.clientId, caseId, file);

  // Versionamento sem sobrescrita: novo upload no mesmo item vira nova versão
  let version = 1;
  let documentId: string;
  if (caseItemId) {
    const [existing] = await db
      .select()
      .from(documents)
      .where(
        and(
          eq(documents.companyId, companyId),
          eq(documents.caseItemId, caseItemId),
          eq(documents.status, "sent")
        )
      )
      .limit(1);
    if (existing) version = existing.version + 1;
  }

  const [created] = await db
    .insert(documents)
    .values({
      companyId,
      caseId,
      caseItemId,
      clientId: row.clientId,
      originalName: file.name,
      storagePath: stored.storagePath,
      mimeType: file.type,
      size: stored.size,
      status: "sent",
      version,
      uploadedByType: "user",
      uploadedByName: user.name,
    })
    .returning();
  documentId = created.id;

  await db.insert(documentVersions).values({
    documentId,
    version,
    storagePath: stored.storagePath,
    size: stored.size,
    mimeType: file.type,
    createdByName: user.name,
  });

  await db
    .update(companies)
    .set({ storageUsedBytes: (company?.storageUsedBytes ?? 0) + stored.size })
    .where(eq(companies.id, companyId));

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "document.uploaded",
    entity: "document",
    entityId: documentId,
    metadata: { originalName: file.name, size: stored.size },
  });

  revalidatePath(`/cases/${caseId}`);
  revalidatePath("/documents");
  return { ok: true };
}
