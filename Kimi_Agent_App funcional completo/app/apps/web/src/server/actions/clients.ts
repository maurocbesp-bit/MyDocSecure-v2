"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb, clients, companies } from "@mydocsecure/database";
import { z } from "zod";
import { clientCreateSchema, clientFieldsConfigSchema, PLANS } from "@mydocsecure/shared";
import { requirePermission, requireCompany } from "@/server/auth";
import { logAudit } from "@/server/audit";

export type ActionResult = { ok: boolean; error?: string };

export async function createClientAction(input: unknown): Promise<ActionResult & { id?: string }> {
  const user = await requirePermission("clients:manage");
  const companyId = await requireCompany(user);

  const parsed = clientCreateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "error.generic" };

  const db = await getDb();

  // Limite de clientes por plano (docs/01-VISION)
  const [company] = await db.query.companies.findMany({
    where: (c, { eq: e }) => e(c.id, companyId),
    limit: 1,
  });
  const plan = PLANS[(company?.plan as keyof typeof PLANS) ?? "basic"] ?? PLANS.basic;
  if (plan.maxClients !== null) {
    const existing = await db.query.clients.findMany({
      where: (c, { eq: e, and: a, isNull: n }) => a(e(c.companyId, companyId), n(c.deletedAt)),
      columns: { id: true },
    });
    if (existing.length >= plan.maxClients) return { ok: false, error: "error.maxClients" };
  }

  const [dupe] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(and(eq(clients.companyId, companyId), eq(clients.email, parsed.data.email)))
    .limit(1);
  if (dupe) return { ok: false, error: "error.duplicateEmail" };

  const [created] = await db
    .insert(clients)
    .values({
      companyId,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? "",
      organization: parsed.data.organization ?? null,
      country: parsed.data.country ?? null,
      notes: parsed.data.notes ?? "",
      customFields: parsed.data.customFields ?? {},
    })
    .returning();

  await logAudit({
    companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "client.created",
    entity: "client",
    entityId: created.id,
    metadata: { name: created.name, email: created.email },
  });

  revalidatePath("/clients");
  return { ok: true, id: created.id };
}

export async function importClientsCSVAction(input: unknown): Promise<ActionResult & { imported?: number; errors?: string[] }> {
  const user = await requirePermission("clients:manage");
  const companyId = await requireCompany(user);

  const { csv } = z.object({ csv: z.string() }).safeParse(input).data ?? {};
  if (!csv) return { ok: false, error: "error.generic" };

  const lines = csv.split("\n").filter((l) => l.trim());
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const rows = lines.slice(1);

  const valid: Array<{
    name: string;
    email: string;
    phone?: string;
    organization?: string;
    country?: string;
    notes?: string;
  }> = [];
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const rowIndex = i + 2;
    const values = rows[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    const row = Object.fromEntries(headers.map((h, idx) => [h, values[idx]]));

    const name = row.nombre || row.name;
    const email = row.email || row.correo;

    if (!name || !email) {
      errors.push(`Fila ${rowIndex}: nombre y email son obligatorios`);
      continue;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(`Fila ${rowIndex}: email inválido`);
      continue;
    }
    if (row.telefono && String(row.telefono).length < 8) {
      errors.push(`Fila ${rowIndex}: teléfono demasiado corto`);
      continue;
    }

    valid.push({
      name,
      email,
      phone: row.telefono || row.phone,
      organization: row.empresa || row.organization,
      country: row.pais || row.country,
      notes: row.notas || row.notes,
    });
  }

  if (valid.length === 0) {
    return { ok: false, error: "error.noValidRows", errors };
  }

  const db = await getDb();
  let imported = 0;
  for (const row of valid) {
    try {
      await db.insert(clients).values({
        companyId,
        ...row,
        customFields: {},
      });
      imported++;
    } catch {
      errors.push(`Fila con email ${row.email}: no se pudo importar (posible duplicado)`);
    }
  }

  revalidatePath("/clients");
  return { ok: true, imported, errors };
}

export async function updateCompanyClientFieldsConfigAction(
  input: unknown
): Promise<ActionResult> {
  const user = await requirePermission("settings:manage");
  const companyId = await requireCompany(user);

  const parsed = clientFieldsConfigSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "error.generic" };

  const db = await getDb();
  await db
    .update(companies)
    .set({ clientFieldsConfig: parsed.data, updatedAt: new Date() })
    .where(eq(companies.id, companyId));

  revalidatePath("/settings/client-fields");
  revalidatePath("/clients/new");
  revalidatePath("/clients");
  return { ok: true };
}
