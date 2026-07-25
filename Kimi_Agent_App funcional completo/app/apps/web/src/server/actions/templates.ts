"use server";

import { revalidatePath } from "next/cache";
import { getDb, templates, templateItems } from "@mydocsecure/database";
import { templateCreateSchema } from "@mydocsecure/shared";
import { requirePermission, requireCompany } from "@/server/auth";
import { logAudit } from "@/server/audit";
import type { ActionResult } from "./clients";

export async function createTemplateAction(input: unknown): Promise<ActionResult & { id?: string }> {
  const user = await requirePermission("templates:manage");
  const companyId = await requireCompany(user);

  const parsed = templateCreateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "error.generic" };

  const db = await getDb();
  const [created] = await db
    .insert(templates)
    .values({
      companyId,
      name: parsed.data.name,
      description: parsed.data.description ?? "",
    })
    .returning();

  await db.insert(templateItems).values(
    parsed.data.items.map((title, i) => ({ templateId: created.id, title, sortOrder: i }))
  );

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "template.created",
    entity: "template",
    entityId: created.id,
    metadata: { name: created.name, items: parsed.data.items.length },
  });

  revalidatePath("/templates");
  return { ok: true, id: created.id };
}
