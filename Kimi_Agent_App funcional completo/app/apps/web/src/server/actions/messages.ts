"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb, messages, cases, notifications } from "@mydocsecure/database";
import { messageSchema } from "@mydocsecure/shared";
import { requireUser, requireCompany } from "@/server/auth";
import { logAudit } from "@/server/audit";
import { getPortalContext } from "@/server/portal";
import type { ActionResult } from "./clients";

// Centro de Mensagens (docs/07-NOTIFICATIONS): histórico persistente e auditável
export async function sendMessageAction(caseId: string, body: string): Promise<ActionResult> {
  const user = await requireUser();
  const companyId = await requireCompany(user);

  const parsed = messageSchema.safeParse({ body });
  if (!parsed.success) return { ok: false, error: "error.generic" };

  const db = await getDb();
  const [row] = await db
    .select({ id: cases.id })
    .from(cases)
    .where(and(eq(cases.id, caseId), eq(cases.companyId, companyId)))
    .limit(1);
  if (!row) return { ok: false, error: "error.notFound" };

  await db.insert(messages).values({
    companyId,
    caseId,
    senderType: "user",
    senderId: user.id,
    senderName: user.name,
    body: parsed.data.body,
  });

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "message.sent",
    entity: "case",
    entityId: caseId,
  });

  revalidatePath(`/cases/${caseId}`);
  return { ok: true };
}

export async function sendPortalMessageAction(token: string, body: string): Promise<ActionResult> {
  const ctx = await getPortalContext(token);
  if (!ctx) return { ok: false, error: "error.unauthorized" };

  const parsed = messageSchema.safeParse({ body });
  if (!parsed.success) return { ok: false, error: "error.generic" };

  const db = await getDb();
  await db.insert(messages).values({
    companyId: ctx.company.id,
    caseId: ctx.caseData.id,
    senderType: "client",
    senderId: ctx.client.id,
    senderName: ctx.client.name,
    body: parsed.data.body,
  });

  await db.insert(notifications).values({
    companyId: ctx.company.id,
    type: "message_received",
    title: ctx.client.name,
    body: ctx.caseData.title,
    caseId: ctx.caseData.id,
  });

  await logAudit({
    companyId: ctx.company.id,
    actorType: "client",
    actorId: ctx.client.id,
    actorName: ctx.client.name,
    action: "message.sent",
    entity: "case",
    entityId: ctx.caseData.id,
  });

  revalidatePath(`/p/${token}`);
  return { ok: true };
}
