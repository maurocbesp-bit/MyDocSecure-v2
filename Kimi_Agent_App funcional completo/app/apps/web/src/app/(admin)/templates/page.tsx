import { asc, eq } from "drizzle-orm";
import { FileStack } from "lucide-react";
import { getDb, templates, templateItems } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { NewTemplateButton } from "@/components/TemplateForms";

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

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("templates.title")}</h1>
        <NewTemplateButton />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {rows.length === 0 && (
          <p className="card px-6 py-12 text-center text-sm text-slate-400 sm:col-span-2">
            {t("templates.empty")}
          </p>
        )}
        {rows.map((tpl) => {
          const tplItems = items.filter((i) => i.templateId === tpl.id);
          return (
            <div key={tpl.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
                    <FileStack className="h-5 w-5 text-primary-600" aria-hidden />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{tpl.name}</p>
                    {tpl.description && <p className="text-sm text-slate-400">{tpl.description}</p>}
                  </div>
                </div>
                <span className="badge bg-slate-100 text-slate-500">
                  {tplItems.length} {t("templates.documents")}
                </span>
              </div>
              <ul className="mt-4 space-y-1.5">
                {tplItems.map((i) => (
                  <li key={i.id} className="flex items-center gap-2 text-sm text-slate-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-600" aria-hidden />
                    {i.title}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
