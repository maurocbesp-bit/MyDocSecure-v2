import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getDb, cases, clients, caseItems, documents, messages } from "@mydocsecure/database";
import { requirePermission, requireCompany, can } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatDate, formatDateTime, formatBytes } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { CaseDetailClient } from "@/components/CaseDetailClient";
import { getPortalLinkForCase } from "@/server/portal";
import type { CaseStatus, DocumentStatus } from "@mydocsecure/shared";

export const dynamic = "force-dynamic";

export default async function CaseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const user = await requirePermission("cases:read");
  const companyId = await requireCompany(user);
  const { t, locale } = await getT();
  const { id } = await params;
  const { created } = await searchParams;

  const db = await getDb();
  const [row] = await db
    .select({ caseData: cases, client: clients })
    .from(cases)
    .innerJoin(clients, eq(cases.clientId, clients.id))
    .where(and(eq(cases.id, id), eq(cases.companyId, companyId)))
    .limit(1);
  if (!row) notFound();

  const items = await db
    .select()
    .from(caseItems)
    .where(and(eq(caseItems.caseId, id), eq(caseItems.companyId, companyId)))
    .orderBy(asc(caseItems.sortOrder));

  const docs = await db
    .select()
    .from(documents)
    .where(and(eq(documents.caseId, id), eq(documents.companyId, companyId), isNull(documents.deletedAt)))
    .orderBy(desc(documents.createdAt));

  const msgs = await db
    .select()
    .from(messages)
    .where(and(eq(messages.caseId, id), eq(messages.companyId, companyId)))
    .orderBy(asc(messages.createdAt))
    .limit(200);

  const token = await getPortalLinkForCase(id);
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host") ?? "";
  const proto = hdrs.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const baseUrl = process.env.APP_BASE_URL ?? (host ? `${proto}://${host}` : "");
  const portalLink = token ? `${baseUrl}/p/${token}` : null;

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/cases"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("cases.title")}
      </Link>

      {created && (
        <p className="mb-4 rounded-mdl bg-success-50 px-4 py-3 text-sm text-success">
          {t("wizard.created")}
        </p>
      )}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {row.caseData.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {row.client.name} · {row.client.email}
            {row.caseData.dueDate && (
              <> · {t("common.dueDate")}: {formatDate(row.caseData.dueDate, locale)}</>
            )}
          </p>
        </div>
        <StatusBadge
          status={row.caseData.status as CaseStatus}
          label={t(`caseStatus.${row.caseData.status}`)}
        />
      </div>

      {row.caseData.message && (
        <div className="card mb-6 border-l-4 border-l-primary-600 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {t("cases.detail.clientMessage")}
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{row.caseData.message}</p>
        </div>
      )}

      <CaseDetailClient
        caseId={id}
        caseStatus={row.caseData.status as CaseStatus}
        portalLink={portalLink}
        items={items.map((i) => ({ id: i.id, title: i.title }))}
        documents={docs.map((d) => ({
          id: d.id,
          caseItemId: d.caseItemId,
          originalName: d.originalName,
          size: d.size,
          status: d.status as DocumentStatus,
          version: d.version,
          rejectionReason: d.rejectionReason,
          uploadedByName: d.uploadedByName,
          uploadedByType: d.uploadedByType,
          createdAt: d.createdAt.toISOString(),
          sizeLabel: formatBytes(d.size),
        }))}
        messages={msgs.map((m) => ({
          id: m.id,
          senderType: m.senderType,
          senderName: m.senderName,
          body: m.body,
          createdAt: m.createdAt.toISOString(),
          createdAtLabel: formatDateTime(m.createdAt, locale),
        }))}
        canUpdate={can(user, "cases:update")}
        canUpload={can(user, "documents:upload")}
        canDelete={can(user, "documents:delete")}
        canDownload={can(user, "documents:download")}
      />
    </div>
  );
}
