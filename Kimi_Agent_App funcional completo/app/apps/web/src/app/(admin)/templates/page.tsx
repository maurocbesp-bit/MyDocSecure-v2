import { asc, eq } from "drizzle-orm";
import { getDb, templates, templateItems } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { NewTemplateButton } from "@/components/TemplateForms";
import { TemplateList, type TemplateListItem } from "@/components/TemplateList";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const user = await requirePermission("templates:manage");
  const companyId = await requireCompany(user);
  const { t } = await getT();

  const db = await getDb();
  const rows = await db
    .select()
    .from(templates)
    .where(eq(templates.companyId, companyId))
    .orderBy(asc(templates.name));

  const items = await db.select().from(templateItems).orderBy(asc(templateItems.sortOrder));

  const serverTemplates: TemplateListItem[] = rows.map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    description: tpl.description,
    items: items.filter((i) => i.templateId === tpl.id).map((i) => i.title),
    createdAt: tpl.createdAt.toISOString(),
    source: "server",
  }));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("templates.title")}</h1>
        <NewTemplateButton />
      </div>

      <TemplateList serverTemplates={serverTemplates} companyId={companyId} />
    </div>
  );
}
