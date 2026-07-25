"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import type { Locale } from "@mydocsecure/shared";
import { setLocaleAction } from "@/server/actions/auth";
import { useT } from "./I18nProvider";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { locale, t } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (next: Locale) => {
    startTransition(async () => {
      await setLocaleAction(next);
      router.refresh();
    });
  };

  return (
    <label
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-mdl border border-slate-200 bg-white px-3 text-sm text-slate-600 ${
        pending ? "opacity-60" : ""
      }`}
      title={t("common.language")}
    >
      <Languages className="h-4 w-4" aria-hidden />
      {!compact && <span className="sr-only">{t("common.language")}</span>}
      <select
        aria-label={t("common.language")}
        className="bg-transparent text-sm outline-none"
        value={locale}
        onChange={(e) => change(e.target.value as Locale)}
      >
        <option value="pt">PT</option>
        <option value="es">ES</option>
        <option value="en">EN</option>
      </select>
    </label>
  );
}
