import Link from "next/link";
import { and, asc, eq, ilike, isNull, sql } from "drizzle-orm";
import { Search, Copy } from "lucide-react";
import { getDb, clients, cases, companies } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatDate } from "@/lib/format";
import { clientFieldsConfigSchema } from "@mydocsecure/shared";
import { ClientListActions } from "./ClientListActions";

export const dynamic = "force-dynamic";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; success?: string; count?: string }>;
}) {
  const user = await requirePermission("clients:manage");
  const companyId = await requireCompany(user);
  const { t, locale } = await getT();
  const { q, success, count } = await searchParams;

  const db = await getDb();
  const conditions = [eq(clients.companyId, companyId), isNull(clients.deletedAt)];
  if (q) conditions.push(ilike(clients.name, `%${q}%`));

  const rows = await db
    .select({
      client: clients,
      caseCount: sql<number>`(SELECT count(*)::int FROM cases WHERE cases.client_id = ${clients.id})`,
    })
    .from(clients)
    .where(and(...conditions))
    .orderBy(asc(clients.name))
    .limit(200);

  const company = await db.query.companies.findFirst({
    where: eq(companies.id, companyId),
  });
  const config = company
    ? clientFieldsConfigSchema.parse(company.clientFieldsConfig)
    : clientFieldsConfigSchema.parse({});

  const activeCustomFields = config.customFields.filter((f) => f.enabled);

  return (
    <div className="mx-auto max-w-5xl">
      {success === "client-created" && (
        <div className="mb-4 rounded-mdl bg-success-50 p-3 text-success">
          Cliente creado correctamente
        </div>
      )}
      {success === "clients-imported" && (
        <div className="mb-4 rounded-mdl bg-success-50 p-3 text-success">
          {count} clientes importados correctamente
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {t("clients.title")}
        </h1>
        <ClientListActions />
      </div>

      <form className="relative mt-5" action="/clients" method="get">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
          aria-hidden
        />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("clients.search")}
          aria-label={t("clients.search")}
          className="input pl-11"
        />
      </form>

      <div className="card mt-5 overflow-x-auto">
        {rows.length === 0 && (
          <p className="px-6 py-12 text-center text-sm text-slate-400">
            {t("clients.empty")}
          </p>
        )}
        {rows.length > 0 && (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">{t("clients.name")}</th>
                <th className="px-5 py-3 font-medium">{t("clients.email")}</th>
                {activeCustomFields.map((field) => (
                  <th key={field.key} className="px-5 py-3 font-medium">
                    {field.label}
                  </th>
                ))}
                <th className="px-5 py-3 font-medium">{t("clients.cases")}</th>
                <th className="px-5 py-3 font-medium">{t("common.createdAt")}</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rows.map(({ client, caseCount }) => (
                <tr key={client.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">
                        {client.name.slice(0, 1).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900">{client.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{client.email}</td>
                  {activeCustomFields.map((field) => (
                    <td key={field.key} className="px-5 py-4 text-slate-600">
                      {(client.customFields as Record<string, string>)?.[field.key] || "-"}
                    </td>
                  ))}
                  <td className="px-5 py-4 text-slate-600">{caseCount}</td>
                  <td className="px-5 py-4 text-slate-500">
                    {formatDate(client.createdAt, locale)}
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/clients/new?duplicate=${client.id}`}
                      className="text-slate-400 hover:text-primary-600"
                      title={t("clients.duplicate")}
                    >
                      <span className="sr-only">{t("clients.duplicate")}</span>
                      <Copy className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
