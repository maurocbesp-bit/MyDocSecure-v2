import { desc, eq, and } from "drizzle-orm";
import { Lock, DatabaseBackup, Scale, Activity, Building2, CheckCircle2 } from "lucide-react";
import { getDb, backups, auditLogs } from "@mydocsecure/database";
import { requireUser } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

// Centro de Confiança (docs/01-BUSINESS_RULES): linguagem simples, transmitir confiança
export default async function TrustCenterPage() {
  const user = await requireUser();
  const { t, locale } = await getT();

  const db = await getDb();
  const [lastBackup] = await db.select().from(backups).orderBy(desc(backups.createdAt)).limit(1);

  const recentAccess = user.companyId
    ? await db
        .select()
        .from(auditLogs)
        .where(and(eq(auditLogs.companyId, user.companyId), eq(auditLogs.action, "auth.login")))
        .orderBy(desc(auditLogs.createdAt))
        .limit(5)
    : [];

  const cards = [
    {
      icon: Lock,
      title: t("trust.encryption.title"),
      body: t("trust.encryption.body"),
    },
    {
      icon: DatabaseBackup,
      title: t("trust.backup.title"),
      body: t("trust.backup.body"),
      extra: `${t("trust.lastBackup")}: ${lastBackup ? formatDateTime(lastBackup.createdAt, locale) : t("common.never")} · ${t("trust.backupFrequency")}: ${t("trust.backup.daily")}`,
    },
    {
      icon: Scale,
      title: t("trust.compliance.title"),
      body: t("trust.compliance.body"),
    },
    {
      icon: Building2,
      title: t("trust.isolation.title"),
      body: t("trust.isolation.body"),
    },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("trust.title")}</h1>
      <p className="mt-1.5 text-sm text-slate-500">{t("trust.subtitle")}</p>

      <div className="mt-5 flex items-center gap-2.5 rounded-mdl bg-success-50 px-4 py-3 text-sm font-medium text-success">
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
        {t("trust.status.operational")}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.title} className="card p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-50">
              <card.icon className="h-5 w-5 text-accent-600" aria-hidden />
            </div>
            <h2 className="font-semibold text-slate-900">{card.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{card.body}</p>
            {card.extra && <p className="mt-2 text-xs text-slate-400">{card.extra}</p>}
          </div>
        ))}
      </div>

      <section className="mt-6">
        <h2 className="mb-1 font-semibold text-slate-900">{t("trust.access.title")}</h2>
        <p className="mb-3 text-sm text-slate-500">{t("trust.access.body")}</p>
        <div className="card divide-y divide-slate-50">
          {recentAccess.length === 0 && (
            <p className="px-5 py-6 text-center text-sm text-slate-400">{t("audit.empty")}</p>
          )}
          {recentAccess.map((log) => (
            <div key={log.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <span className="font-medium text-slate-700">{log.actorName}</span>
              <span className="text-xs text-slate-400">
                {formatDateTime(log.createdAt, locale)} · {log.ip ?? "—"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
