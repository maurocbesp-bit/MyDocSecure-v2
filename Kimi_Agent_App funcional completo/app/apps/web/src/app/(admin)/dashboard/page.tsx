import Link from "next/link";
import { and, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { FilePlus2, UserPlus, FileStack, Clock, UploadCloud, FolderCheck, Building2 } from "lucide-react";
import {
  getDb,
  cases,
  caseItems,
  documents,
  clients,
  auditLogs,
  companies,
  users,
} from "@mydocsecure/database";
import { requireUser } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import type { CaseStatus, DocumentStatus } from "@mydocsecure/shared";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const { t, locale } = await getT();
  const db = await getDb();

  // Visão do Super Admin: estatísticas globais da plataforma
  if (user.isSuperAdmin) {
    const [counts] = await db
      .select({
        companies: sql<number>`(SELECT count(*)::int FROM companies WHERE deleted_at IS NULL)`,
        users: sql<number>`(SELECT count(*)::int FROM users WHERE company_id IS NOT NULL)`,
        clients: sql<number>`(SELECT count(*)::int FROM clients WHERE deleted_at IS NULL)`,
        cases: sql<number>`(SELECT count(*)::int FROM cases)`,
        documents: sql<number>`(SELECT count(*)::int FROM documents WHERE deleted_at IS NULL)`,
      })
      .from(companies)
      .limit(1);

    const allCompanies = await db
      .select()
      .from(companies)
      .where(isNull(companies.deletedAt))
      .orderBy(desc(companies.createdAt))
      .limit(50);

    return (
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {t("dashboard.title")} · Super Admin
        </h1>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[
            { label: "Empresas", value: counts?.companies ?? 0 },
            { label: "Usuários", value: counts?.users ?? 0 },
            { label: t("settings.clients"), value: counts?.clients ?? 0 },
            { label: t("nav.cases"), value: counts?.cases ?? 0 },
            { label: t("nav.documents"), value: counts?.documents ?? 0 },
          ].map((s) => (
            <div key={s.label} className="card p-4">
              <p className="text-2xl font-semibold text-slate-900">{s.value}</p>
              <p className="mt-1 text-xs text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
        <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Empresas
        </h2>
        <div className="card divide-y divide-slate-50">
          {allCompanies.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50">
                  <Building2 className="h-4.5 w-4.5 text-primary-600" aria-hidden />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.slug}</p>
                </div>
              </div>
              <span className="badge bg-slate-100 text-slate-600">{c.plan}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const companyId = user.companyId!;

  // Documentos aguardando revisão (enviados ou em revisão)
  const waitingReview = await db
    .select({ doc: documents, caseTitle: cases.title })
    .from(documents)
    .innerJoin(cases, eq(documents.caseId, cases.id))
    .where(
      and(
        eq(documents.companyId, companyId),
        isNull(documents.deletedAt),
        inArray(documents.status, ["sent", "in_review"])
      )
    )
    .orderBy(desc(documents.createdAt))
    .limit(8);

  // Uploads pendentes = itens solicitados sem documento aprovado
  const companyCases = await db
    .select()
    .from(cases)
    .where(and(eq(cases.companyId, companyId), inArray(cases.status, ["active", "in_progress"])))
    .orderBy(desc(cases.createdAt))
    .limit(100);

  const companyClients = await db
    .select()
    .from(clients)
    .where(and(eq(clients.companyId, companyId), isNull(clients.deletedAt)));

  const clientMap = new Map(companyClients.map((c) => [c.id, c.name]));

  const allItems = companyCases.length
    ? await db
        .select()
        .from(caseItems)
        .where(and(eq(caseItems.companyId, companyId)))
    : [];
  const allDocs = await db
    .select()
    .from(documents)
    .where(and(eq(documents.companyId, companyId), isNull(documents.deletedAt)));

  const pendingItems = allItems.filter(
    (item) => !allDocs.some((d) => d.caseItemId === item.id && ["sent", "in_review", "approved"].includes(d.status))
  );

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const completedThisMonth = await db
    .select({ id: cases.id })
    .from(cases)
    .where(and(eq(cases.companyId, companyId), eq(cases.status, "completed"), gte(cases.completedAt, monthStart)));

  const recentAudit = await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.companyId, companyId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(10);

  const stats = [
    { label: t("dashboard.waitingReview"), value: waitingReview.length, icon: Clock, href: "/cases" },
    { label: t("dashboard.pendingUploads"), value: pendingItems.length, icon: UploadCloud, href: "/cases" },
    { label: t("dashboard.activeCases"), value: companyCases.length, icon: FolderCheck, href: "/cases" },
    { label: t("dashboard.completedThisMonth"), value: completedThisMonth.length, icon: FolderCheck, href: "/cases" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {t("dashboard.greeting")}, {user.name.split(" ")[0]}
      </h1>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-4 transition-shadow hover:shadow-lift">
            <div className="flex items-center justify-between">
              <p className="text-3xl font-semibold text-slate-900">{s.value}</p>
              <s.icon className="h-5 w-5 text-slate-300" aria-hidden />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
            {t("dashboard.waitingReview")}
          </h2>
          <div className="card divide-y divide-slate-50">
            {waitingReview.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-400">{t("dashboard.empty")}</p>
            )}
            {waitingReview.map(({ doc, caseTitle }) => (
              <Link
                key={doc.id}
                href={`/cases/${doc.caseId}`}
                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{doc.originalName}</p>
                  <p className="truncate text-xs text-slate-400">
                    {clientMap.get(doc.clientId)} · {caseTitle}
                  </p>
                </div>
                <StatusBadge
                  status={doc.status as DocumentStatus}
                  label={t(`docStatus.${doc.status}`)}
                />
              </Link>
            ))}
          </div>

          <h2 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-slate-400">
            {t("dashboard.recentActivity")}
          </h2>
          <div className="card divide-y divide-slate-50">
            {recentAudit.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-400">{t("dashboard.empty")}</p>
            )}
            {recentAudit.map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-700">
                    <span className="font-medium">{log.actorName}</span>{" "}
                    <span className="text-slate-400">·</span>{" "}
                    <span className="text-slate-500">{log.action}</span>
                  </p>
                </div>
                <p className="shrink-0 text-xs text-slate-400">{formatDateTime(log.createdAt, locale)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
            {t("dashboard.quickActions")}
          </h2>
          <div className="space-y-3">
            <Link href="/cases/new" className="btn-primary w-full">
              <FilePlus2 className="h-4.5 w-4.5" aria-hidden />
              {t("dashboard.newCase")}
            </Link>
            <Link href="/clients/new" className="btn-secondary w-full">
              <UserPlus className="h-4.5 w-4.5" aria-hidden />
              {t("dashboard.newClient")}
            </Link>
            <Link href="/templates" className="btn-secondary w-full">
              <FileStack className="h-4.5 w-4.5" aria-hidden />
              {t("dashboard.newTemplate")}
            </Link>
          </div>

          <h2 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-slate-400">
            {t("cases.title")}
          </h2>
          <div className="card divide-y divide-slate-50">
            {companyCases.slice(0, 5).map((c) => (
              <Link key={c.id} href={`/cases/${c.id}`} className="block px-5 py-3.5 hover:bg-slate-50">
                <p className="truncate text-sm font-medium text-slate-800">{c.title}</p>
                <div className="mt-1.5 flex items-center justify-between">
                  <p className="truncate text-xs text-slate-400">{clientMap.get(c.clientId)}</p>
                  <StatusBadge status={c.status as CaseStatus} label={t(`caseStatus.${c.status}`)} />
                </div>
              </Link>
            ))}
            {companyCases.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-400">{t("cases.empty")}</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
