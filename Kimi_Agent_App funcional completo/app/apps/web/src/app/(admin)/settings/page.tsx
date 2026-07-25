import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { getDb, companies, clients } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { formatBytes } from "@/lib/format";
import { SettingsForm } from "@/components/SettingsForm";
import { PLANS, type PlanId } from "@mydocsecure/shared";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requirePermission("settings:manage");
  const companyId = await requireCompany(user);
  const { t } = await getT();

  const db = await getDb();
  const [company] = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
  if (!company) return null;

  const [usage] = await db
    .select({ clients: sql<number>`count(*)::int` })
    .from(clients)
    .where(eq(clients.companyId, companyId));

  const plan = PLANS[(company.plan as PlanId) ?? "basic"] ?? PLANS.basic;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("settings.title")}</h1>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="card p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">{t("settings.plan")}</p>
          <p className="mt-1 text-lg font-semibold capitalize text-slate-900">{company.plan}</p>
          <p className="text-sm text-slate-400">€{plan.priceEur}/mês</p>
        </div>
        <div className="card p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">{t("settings.usage")}</p>
          <p className="mt-1 text-sm text-slate-600">
            {t("settings.clients")}: {usage?.clients ?? 0}
            {plan.maxClients !== null && ` / ${plan.maxClients}`}
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            {t("settings.storage")}: {formatBytes(company.storageUsedBytes)} / {plan.storageGb} GB
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Link
          href="/settings/client-fields"
          className="card flex flex-col justify-between p-4 transition-shadow hover:shadow-lift"
        >
          <p className="text-xs uppercase tracking-wide text-slate-400">Formularios</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">Campos de cliente</p>
          <p className="mt-1 text-sm text-slate-500">
            Personaliza qué campos aparecen al crear y listar clientes.
          </p>
        </Link>
      </div>

      <div className="mt-5">
        <SettingsForm
          initial={{
            name: company.name,
            primaryColor: company.primaryColor,
            portalMessage: company.portalMessage,
            defaultDueDays: company.defaultDueDays,
          }}
        />
      </div>
    </div>
  );
}
