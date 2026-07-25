import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { getDb, documents } from "@mydocsecure/database";
import { getSessionUser, can } from "@/server/auth";
import { getPortalContext } from "@/server/portal";
import { readStoredFile } from "@/server/storage";
import { logAudit } from "@/server/audit";

export const runtime = "nodejs";

// Download autorizado (docs/07-STORAGE): verifica permissão antes de servir.
// Dois caminhos: usuário interno (sessão + tenant) ou cliente (magic link do mesmo caso).
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await getDb();

  const [doc] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), isNull(documents.deletedAt)))
    .limit(1);
  if (!doc) return NextResponse.json({ error: "not_found" }, { status: 404 });

  let actorName = "";
  let actorType: "user" | "client" = "user";
  let actorId: string | null = null;

  const portalToken = req.nextUrl.searchParams.get("portal");
  if (portalToken) {
    const ctx = await getPortalContext(portalToken);
    if (!ctx || ctx.caseData.id !== doc.caseId || ctx.company.id !== doc.companyId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    actorName = ctx.client.name;
    actorType = "client";
    actorId = ctx.client.id;
  } else {
    const user = await getSessionUser();
    if (!user || !can(user, "documents:download")) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    // Isolamento multi-tenant: documento precisa ser da empresa do usuário
    if (user.companyId !== doc.companyId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    actorName = user.name;
    actorType = "user";
    actorId = user.id;
  }

  let buffer: Buffer;
  try {
    buffer = await readStoredFile(doc.storagePath);
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  await logAudit({
    companyId: doc.companyId,
    actorType,
    actorId,
    actorName,
    action: "document.downloaded",
    entity: "document",
    entityId: doc.id,
    metadata: { originalName: doc.originalName },
  });

  const safeName = doc.originalName.replace(/[^\w.\- ]/g, "_");
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Length": String(buffer.length),
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
