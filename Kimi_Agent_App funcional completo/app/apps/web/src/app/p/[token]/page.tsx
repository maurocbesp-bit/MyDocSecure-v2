import { asc, desc, eq, and, isNull } from "drizzle-orm";
import { ShieldCheck, Link2Off } from "lucide-react";
import { getDb, caseItems, documents, messages } from "@mydocsecure/database";
import { getPortalContext } from "@/server/portal";
import { getT } from "@/lib/locale";
import { formatDate, formatDateTime } from "@/lib/format";
import { PLANS, type PlanId, type DocumentStatus } from "@mydocsecure/shared";
import { PortalClient } from "@/components/PortalClient";
import { LanguageSelector } from "@/components/LanguageSelector";

export const dynamic = "force-dynamic";

export default async function PortalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t, locale } = await getT();
  const ctx = await getPortalContext(token);

  // Link expirado ou inválido — mensagem clara (Zero Fricção também no erro)
  if (!ctx) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
          <Link2Off className="h-7 w-7 text-slate-400" aria-hidden />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-slate-900">{t("portal.expired.title")}</h1>
        <p className="mt-2 max-w-sm text-sm text-slate-500">{t("portal.expired.body")}</p>
        <p className="mt-8 text-xs text-slate-300">{t("portal.poweredBy")}</p>
      </div>
    );
  }

  const db = await getDb();
  const items = await db
    .select()
    .from(caseItems)
    .where(and(eq(caseItems.caseId, ctx.caseData.id), eq(caseItems.companyId, ctx.company.id)))
    .orderBy(asc(caseItems.sortOrder));

  const docs = await db
    .select()
    .from(documents)
    .where(
      and(
        eq(documents.caseId, ctx.caseData.id),
        eq(documents.companyId, ctx.company.id),
        isNull(documents.deletedAt)
      )
    )
    .orderBy(desc(documents.createdAt));

  const msgs = await db
    .select()
    .from(messages)
    .where(and(eq(messages.caseId, ctx.caseData.id), eq(messages.companyId, ctx.company.id)))
    .orderBy(asc(messages.createdAt))
    .limit(200);

  const plan = PLANS[(ctx.company.plan as PlanId) ?? "basic"] ?? PLANS.basic;
  const firstName = ctx.client.name.split(" ")[0];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: ctx.company.primaryColor }}
            >
              <ShieldCheck className="h-5 w-5 text-white" aria-hidden />
            </div>
            <span className="font-semibold tracking-tight text-slate-900">{ctx.company.name}</span>
          </div>
          <LanguageSelector compact />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {t("portal.greeting")}, {firstName}
          </h1>
          <p className="mt-2 leading-relaxed text-slate-500">
            <span className="font-medium text-slate-700">{ctx.company.name}</span> {t("portal.intro")}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {ctx.caseData.title}
            {ctx.caseData.dueDate && (
              <> · {t("portal.dueDate")}: {formatDate(ctx.caseData.dueDate, locale)}</>
            )}
          </p>
          {ctx.company.portalMessage && (
            <p className="mt-3 rounded-xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
              {ctx.company.portalMessage}
            </p>
          )}
          {ctx.caseData.message && (
            <p className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-100 bg-white px-4 py-3 text-sm text-slate-600">
              {ctx.caseData.message}
            </p>
          )}
        </div>

        <PortalClient
          token={token}
          companyName={ctx.company.name}
          primaryColor={ctx.company.primaryColor}
          caseTitle={ctx.caseData.title}
          dueDateLabel={ctx.caseData.dueDate ? formatDate(ctx.caseData.dueDate, locale) : null}
          maxFileMb={plan.maxFileMb}
          items={items.map((i) => ({ id: i.id, title: i.title }))}
          documents={docs.map((d) => ({
            id: d.id,
            caseItemId: d.caseItemId,
            originalName: d.originalName,
            status: d.status as DocumentStatus,
            rejectionReason: d.rejectionReason,
            version: d.version,
          }))}
          messages={msgs.map((m) => ({
            id: m.id,
            senderType: m.senderType,
            senderName: m.senderType === "client" ? t("messages.you") : m.senderName,
            body: m.body,
            createdAtLabel: formatDateTime(m.createdAt, locale),
          }))}
        />
      </main>
    </div>
  );
}
