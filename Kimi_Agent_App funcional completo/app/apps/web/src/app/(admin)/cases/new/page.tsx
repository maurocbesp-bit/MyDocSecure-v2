import { asc, eq, isNull, and } from "drizzle-orm";
import { getDb, templates, templateItems, clients, companies } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { CaseWizard } from "@/components/CaseWizard";

export const dynamic = "force-dynamic";

export default async function NewCasePage() {
  const user = await requirePermission("cases:create");
  const companyId = await requireCompany(user);

  const db = await getDb();
  const tpls = await db
    .select()
    .from(templates)
    .where(eq(templates.companyId, companyId))
    .orderBy(asc(templates.name));

  const tplItems = await db
    .select()
    .from(templateItems)
    .orderBy(asc(templateItems.sortOrder));

  const clientRows = await db
    .select()
    .from(clients)
    .where(and(eq(clients.companyId, companyId), isNull(clients.deletedAt)))
    .orderBy(asc(clients.name));

  const [company] = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);

  return (
    <CaseWizard
      companyId={companyId}
      templates={tpls.map((tpl) => ({
        id: tpl.id,
        name: tpl.name,
        description: tpl.description,
        items: tplItems.filter((i) => i.templateId === tpl.id).map((i) => i.title),
        createdAt: tpl.createdAt.toISOString(),
      }))}
      clients={clientRows.map((c) => ({ id: c.id, name: c.name, email: c.email }))}
      defaultDueDays={company?.defaultDueDays ?? 15}
    />
  );
}
