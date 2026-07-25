"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateCompanySettingsAction } from "@/server/actions/team";
import { useT } from "./I18nProvider";

export function SettingsForm({
  initial,
}: {
  initial: { name: string; primaryColor: string; portalMessage: string; defaultDueDays: number };
}) {
  const { t } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState(initial);

  const submit = () => {
    setSaved(false);
    startTransition(async () => {
      const result = await updateCompanySettingsAction(form);
      if (result.ok) {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 3000);
      }
    });
  };

  return (
    <div className="card space-y-4 p-6">
      {saved && (
        <p role="status" className="rounded-mdl bg-success-50 px-4 py-2.5 text-sm text-success">
          {t("settings.saved")}
        </p>
      )}
      <div>
        <label className="label" htmlFor="st-name">{t("settings.company")}</label>
        <input id="st-name" className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
      </div>
      <div>
        <label className="label" htmlFor="st-color">{t("settings.brandColor")}</label>
        <div className="flex items-center gap-3">
          <input
            id="st-color"
            type="color"
            className="h-11 w-16 cursor-pointer rounded-xl border border-slate-200"
            value={form.primaryColor}
            onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))}
          />
          <span className="text-sm text-slate-500">{form.primaryColor}</span>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="st-msg">{t("settings.portalMessage")}</label>
        <textarea
          id="st-msg"
          rows={3}
          className="input min-h-[72px]"
          value={form.portalMessage}
          onChange={(e) => setForm((p) => ({ ...p, portalMessage: e.target.value }))}
        />
      </div>
      <div>
        <label className="label" htmlFor="st-days">{t("settings.defaultDueDays")}</label>
        <input
          id="st-days"
          type="number"
          min={1}
          max={365}
          className="input max-w-[160px]"
          value={form.defaultDueDays}
          onChange={(e) => setForm((p) => ({ ...p, defaultDueDays: Number(e.target.value) }))}
        />
      </div>
      <div className="flex justify-end">
        <button type="button" className="btn-primary" disabled={pending} onClick={submit}>
          {pending ? t("common.loading") : t("common.save")}
        </button>
      </div>
    </div>
  );
}
