import Link from "next/link";
import { and, desc, eq, isNull } from "drizzle-orm";
import { Download, FileText } from "lucide-react";
import { getDb, documents, cases, clients } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatDateTime, formatBytes } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import type { DocumentStatus } from "@mydocsecure/shared";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const user = await requirePermission("documents:download");
  const companyId = await requireCompany(user);
  const { t, locale } = await getT();

  const db = await getDb();
  const rows = await db
    .select({ doc: documents, caseTitle: cases.title, clientName: clients.name })
    .from(documents)
    .innerJoin(cases, eq(documents.caseId, cases.id))
    .innerJoin(clients, eq(documents.clientId, clients.id))
    .where(and(eq(documents.companyId, companyId), isNull(documents.deletedAt)))
    .orderBy(desc(documents.createdAt))
    .limit(200);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("documents.title")}</h1>

      <div className="card mt-5 divide-y divide-slate-50">
        {rows.length === 0 && (
          <p className="px-6 py-12 text-center text-sm text-slate-400">{t("documents.empty")}</p>
        )}
        {rows.map(({ doc, caseTitle, clientName }) => (
          <div key={doc.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
              <FileText className="h-5 w-5 text-slate-500" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/cases/${doc.caseId}`} className="truncate font-medium text-slate-900 hover:text-primary-700">
                {doc.originalName}
              </Link>
              <p className="truncate text-sm text-slate-400">
                {clientName} · {caseTitle} · {formatBytes(doc.size)} · v{doc.version}
              </p>
            </div>
            <span className="text-xs text-slate-400 max-sm:hidden">
              {t("documents.uploadedBy")} {doc.uploadedByName}
              <br />
              {formatDateTime(doc.createdAt, locale)}
            </span>
            <StatusBadge status={doc.status as DocumentStatus} label={t(`docStatus.${doc.status}`)} />
            <a
              href={`/api/documents/${doc.id}/download`}
              aria-label={t("common.download")}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
            >
              <Download className="h-4.5 w-4.5" aria-hidden />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
