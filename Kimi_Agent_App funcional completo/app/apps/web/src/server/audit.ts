import "server-only";
import { headers } from "next/headers";
import { getDb, auditLogs } from "@mydocsecure/database";

// Trazabilidad Total (Constituição do Produto): quem, o quê, quando, onde.
// audit_logs é imutável — a aplicação só insere, nunca edita nem remove.

export interface AuditInput {
  companyId: string | null;
  actorType: "user" | "client" | "system";
  actorId?: string | null;
  actorName: string;
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}

export async function logAudit(input: AuditInput): Promise<void> {
  try {
    const hdrs = await headers();
    const ip =
      hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      hdrs.get("x-real-ip") ??
      null;
    const db = await getDb();
    await db.insert(auditLogs).values({
      companyId: input.companyId,
      actorType: input.actorType,
      actorId: input.actorId ?? null,
      actorName: input.actorName,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? null,
      metadata: input.metadata ?? null,
      ip,
    });
  } catch (err) {
    // Auditoria nunca deve quebrar o fluxo principal, mas fica registrada no log do servidor.
    console.error("audit failure", err);
  }
}
