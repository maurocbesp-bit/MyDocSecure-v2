"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb, users, hashPassword } from "@mydocsecure/database";
import { teamInviteSchema, companySettingsSchema } from "@mydocsecure/shared";
import { requirePermission, requireCompany } from "@/server/auth";
import { logAudit } from "@/server/audit";
import type { ActionResult } from "./clients";

export async function inviteMemberAction(input: unknown): Promise<ActionResult> {
  const user = await requirePermission("users:manage");
  const companyId = await requireCompany(user);

  const parsed = teamInviteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "error.generic" };

  const db = await getDb();
  const [existing] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  if (existing) return { ok: false, error: "error.generic" };

  const [created] = await db
    .insert(users)
    .values({
      companyId,
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash: await hashPassword(parsed.data.password),
      role: parsed.data.role,
      status: "active",
    })
    .returning();

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "user.invited",
    entity: "user",
    entityId: created.id,
    metadata: { email: created.email, role: created.role },
  });

  revalidatePath("/team");
  return { ok: true };
}

export async function toggleUserStatusAction(userId: string): Promise<ActionResult> {
  const user = await requirePermission("users:manage");
  const companyId = await requireCompany(user);
  if (userId === user.id) return { ok: false, error: "error.generic" };

  const db = await getDb();
  const [target] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), eq(users.companyId, companyId)))
    .limit(1);
  if (!target) return { ok: false, error: "error.notFound" };

  const next = target.status === "active" ? "inactive" : "active";
  await db
    .update(users)
    .set({ status: next, updatedAt: new Date() })
    .where(and(eq(users.id, userId), eq(users.companyId, companyId)));

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: next === "inactive" ? "user.deactivated" : "user.activated",
    entity: "user",
    entityId: userId,
    metadata: { email: target.email },
  });

  revalidatePath("/team");
  return { ok: true };
}

export async function updateCompanySettingsAction(input: unknown): Promise<ActionResult> {
  const user = await requirePermission("settings:manage");
  const companyId = await requireCompany(user);

  const parsed = companySettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "error.generic" };

  const db = await getDb();
  const { companies } = await import("@mydocsecure/database");
  await db
    .update(companies)
    .set({
      name: parsed.data.name,
      primaryColor: parsed.data.primaryColor,
      portalMessage: parsed.data.portalMessage ?? "",
      defaultDueDays: parsed.data.defaultDueDays,
      updatedAt: new Date(),
    })
    .where(eq(companies.id, companyId));

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "settings.updated",
    entity: "company",
    entityId: companyId,
  });

  revalidatePath("/settings");
  return { ok: true };
}
