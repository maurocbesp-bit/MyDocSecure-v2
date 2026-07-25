import Link from "next/link";
import { and, desc, eq, isNull, ilike } from "drizzle-orm";
import { Plus, Search } from "lucide-react";
import { getDb, cases, clients, caseItems, documents } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import type { CaseStatus } from "@mydocsecure/shared";

export const dynamic = "force-dynamic";

export default async function CasesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requirePermission("cases:read");
  const companyId = await requireCompany(user);
  const { t, locale } = await getT();
  const { q } = await searchParams;

  const db = await getDb();
  const conditions = [eq(cases.companyId, companyId)];
  if (q) conditions.push(ilike(cases.title, `%${q}%`));

  const rows = await db
    .select({ caseData: cases, clientName: clients.name })
    .from(cases)
    .innerJoin(clients, eq(cases.clientId, clients.id))
    .where(and(...conditions))
    .orderBy(desc(cases.createdAt))
    .limit(100);

  const items = await db.select().from(caseItems).where(eq(caseItems.companyId, companyId));
  const docs = await db
    .select()
    .from(documents)
    .where(and(eq(documents.companyId, companyId), isNull(documents.deletedAt)));

  const progressFor = (caseId: string) => {
    const total = items.filter((i) => i.caseId === caseId).length;
    if (total === 0) return { total: 0, done: 0, pct: 0 };
    const done = items.filter(
      (i) => i.caseId === caseId && docs.some((d) => d.caseItemId === i.id && d.status === "approved")
    ).length;
    return { total, done, pct: Math.round((done / total) * 100) };
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("cases.title")}</h1>
        <Link href="/cases/new" className="btn-primary">
          <Plus className="h-4.5 w-4.5" aria-hidden />
          {t("cases.new")}
        </Link>
      </div>

      <form className="relative mt-5" action="/cases" method="get">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("cases.search")}
          aria-label={t("cases.search")}
          className="input pl-11"
        />
      </form>

      <div className="mt-5 space-y-3">
        {rows.length === 0 && (
          <div className="card px-6 py-12 text-center text-sm text-slate-400">{t("cases.empty")}</div>
        )}
        {rows.map(({ caseData: c, clientName }) => {
          const prog = progressFor(c.id);
          return (
            <Link
              key={c.id}
              href={`/cases/${c.id}`}
              className="card flex flex-col gap-3 p-5 transition-shadow hover:shadow-lift sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">{c.title}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {clientName}
                  {c.dueDate && ` · ${t("common.dueDate")}: ${formatDate(c.dueDate, locale)}`}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-32">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>{t("cases.progress")}</span>
                    <span>
                      {prog.done}/{prog.total}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-accent-600 transition-all"
                      style={{ width: `${prog.pct}%` }}
                    />
                  </div>
                </div>
                <StatusBadge status={c.status as CaseStatus} label={t(`caseStatus.${c.status}`)} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
