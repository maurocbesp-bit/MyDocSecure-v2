import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, Zap, Workflow, Lock } from "lucide-react";
import { getT } from "@/lib/locale";
import { getSessionUser } from "@/server/auth";
import { LanguageSelector } from "@/components/LanguageSelector";
import { PLANS, type PlanId } from "@mydocsecure/shared";

export default async function LandingPage() {
  const { t } = await getT();
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  const planKeys: Record<PlanId, string> = {
    basic: "landing.plans.basic",
    professional: "landing.plans.professional",
    enterprise: "landing.plans.enterprise",
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600">
            <ShieldCheck className="h-5 w-5 text-white" aria-hidden />
          </div>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            {t("app.name")}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSelector compact />
          <Link href="/login" className="btn-secondary">
            {t("landing.hero.login")}
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-3xl px-6 pb-16 pt-14 text-center sm:pt-20">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {t("landing.hero.title")}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-slate-500">
            {t("landing.hero.subtitle")}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className="btn-primary w-full sm:w-auto">
              {t("landing.hero.cta")}
            </Link>
            <Link href="/login" className="btn-secondary w-full sm:w-auto">
              {t("landing.hero.login")}
            </Link>
          </div>
          <p className="mt-6 inline-flex items-center gap-1.5 text-sm text-slate-400">
            <Lock className="h-3.5 w-3.5" aria-hidden />
            AES-256 · TLS 1.3 · LGPD/GDPR
          </p>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-16">
          <h2 className="mb-8 text-center text-xl font-semibold text-slate-800">
            {t("landing.features.title")}
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { icon: Zap, title: t("landing.features.1.title"), body: t("landing.features.1.body") },
              { icon: ShieldCheck, title: t("landing.features.2.title"), body: t("landing.features.2.body") },
              { icon: Workflow, title: t("landing.features.3.title"), body: t("landing.features.3.body") },
            ].map((f) => (
              <div key={f.title} className="card p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
                  <f.icon className="h-5 w-5 text-primary-600" aria-hidden />
                </div>
                <h3 className="mb-2 font-semibold text-slate-900">{f.title}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-20">
          <h2 className="mb-8 text-center text-xl font-semibold text-slate-800">
            {t("landing.plans.title")}
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {(Object.keys(PLANS) as PlanId[]).map((planId) => {
              const plan = PLANS[planId];
              return (
                <div
                  key={planId}
                  className={`card p-6 ${planId === "professional" ? "ring-2 ring-primary-600" : ""}`}
                >
                  <h3 className="font-semibold text-slate-900">{t(planKeys[planId])}</h3>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    €{plan.priceEur}
                    <span className="text-base font-normal text-slate-400">
                      {t("landing.plans.perMonth")}
                    </span>
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-slate-500">
                    <li>
                      {plan.maxClients ?? t("landing.plans.unlimited")}{" "}
                      {plan.maxClients ? t("landing.plans.clients") : t("landing.plans.clients")}
                    </li>
                    <li>
                      {plan.storageGb} GB {t("landing.plans.storage")}
                    </li>
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-400">
        {t("landing.footer")}
      </footer>
    </div>
  );
}
