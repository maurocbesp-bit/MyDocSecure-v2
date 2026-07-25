"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { loginAction, registerAction, type FormState } from "@/server/actions/auth";
import { useT } from "./I18nProvider";
import { LanguageSelector } from "./LanguageSelector";

function SubmitButton({ label, pending }: { label: string; pending: boolean }) {
  const { t } = useT();
  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      {pending ? t("common.loading") : label}
    </button>
  );
}

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const { t } = useT();
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex justify-end p-4">
        <LanguageSelector compact />
      </div>
      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600">
              <ShieldCheck className="h-6 w-6 text-white" aria-hidden />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          </div>
          <div className="card p-6 sm:p-8">{children}</div>
          <p className="mt-6 text-center text-xs text-slate-400">{t("app.name")}</p>
        </div>
      </div>
    </div>
  );
}

export function LoginForm() {
  const { t } = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, null);

  return (
    <AuthShell title={t("login.title")} subtitle={t("login.subtitle")}>
      <form action={action} className="space-y-4">
        {state?.error && (
          <p role="alert" className="rounded-mdl bg-danger-50 px-4 py-3 text-sm text-danger">
            {t(state.error)}
          </p>
        )}
        <div>
          <label htmlFor="email" className="label">
            {t("common.email")}
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">
            {t("common.password")}
          </label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
        </div>
        <SubmitButton label={t("login.submit")} pending={pending} />
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        {t("login.noAccount")}{" "}
        <Link href="/register" className="font-medium text-primary-600 hover:underline">
          {t("login.createAccount")}
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterForm() {
  const { t } = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(registerAction, null);

  return (
    <AuthShell title={t("register.title")} subtitle={t("register.subtitle")}>
      <form action={action} className="space-y-4">
        {state?.error && (
          <p role="alert" className="rounded-mdl bg-danger-50 px-4 py-3 text-sm text-danger">
            {t(state.error)}
          </p>
        )}
        <div>
          <label htmlFor="companyName" className="label">
            {t("register.companyName")}
          </label>
          <input id="companyName" name="companyName" type="text" required minLength={2} className="input" />
        </div>
        <div>
          <label htmlFor="name" className="label">
            {t("register.yourName")}
          </label>
          <input id="name" name="name" type="text" required minLength={2} autoComplete="name" className="input" />
        </div>
        <div>
          <label htmlFor="email" className="label">
            {t("common.email")}
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">
            {t("common.password")}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="input"
            placeholder={t("register.passwordHint")}
          />
        </div>
        <SubmitButton label={t("register.submit")} pending={pending} />
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        {t("register.hasAccount")}{" "}
        <Link href="/login" className="font-medium text-primary-600 hover:underline">
          {t("register.login")}
        </Link>
      </p>
    </AuthShell>
  );
}
