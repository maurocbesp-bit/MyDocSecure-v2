import { desc, eq } from "drizzle-orm";
import { ShieldCheck } from "lucide-react";
import { getDb, auditLogs } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const user = await requirePermission("audit:read");
  const companyId = await requireCompany(user);
  const { t, locale } = await getT();

  const db = await getDb();
  const rows = await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.companyId, companyId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(200);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("audit.title")}</h1>
      <p className="mt-1.5 text-sm text-slate-500">{t("audit.subtitle")}</p>

      <div className="mt-4 flex items-center gap-2 rounded-mdl bg-accent-50 px-4 py-3 text-sm text-accent-700">
        <ShieldCheck className="h-4.5 w-4.5 shrink-0" aria-hidden />
        {t("audit.immutable")}
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
              <th className="px-5 py-3 font-medium">{t("audit.when")}</th>
              <th className="px-5 py-3 font-medium">{t("audit.who")}</th>
              <th className="px-5 py-3 font-medium">{t("audit.what")}</th>
              <th className="px-5 py-3 font-medium">{t("audit.where")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-slate-400">
                  {t("audit.empty")}
                </td>
              </tr>
            )}
            {rows.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                  {formatDateTime(log.createdAt, locale)}
                </td>
                <td className="px-5 py-3">
                  <span className="font-medium text-slate-800">{log.actorName}</span>
                  <span className="ml-1.5 text-xs text-slate-400">({log.actorType})</span>
                </td>
                <td className="px-5 py-3 text-slate-600">
                  <code className="rounded bg-slate-50 px-1.5 py-0.5 text-xs">{log.action}</code>
                </td>
                <td className="px-5 py-3 text-xs text-slate-400">{log.ip ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
