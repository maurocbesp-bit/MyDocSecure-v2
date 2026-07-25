"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { createClientAction } from "@/server/actions/clients";
import { useT } from "./I18nProvider";

export function NewClientButton() {
  const { t } = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const result = await createClientAction(form);
      if (result.ok) {
        setOpen(false);
        setForm({ name: "", email: "", phone: "", notes: "" });
        router.refresh();
      } else {
        setError(t("error.generic"));
      }
    });
  };

  if (!open) {
    return (
      <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
        <Plus className="h-4.5 w-4.5" aria-hidden />
        {t("clients.new")}
      </button>
    );
  }

  return (
    <div className="card fixed inset-x-4 top-20 z-50 mx-auto max-w-md p-6 shadow-lift sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">{t("clients.new")}</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label={t("common.close")} className="text-slate-400 hover:text-slate-700">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      {error && (
        <p role="alert" className="mb-3 rounded-mdl bg-danger-50 px-4 py-2.5 text-sm text-danger">{error}</p>
      )}
      <div className="space-y-3">
        <div>
          <label className="label" htmlFor="cl-name">{t("common.name")}</label>
          <input id="cl-name" className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        </div>
        <div>
          <label className="label" htmlFor="cl-email">{t("common.email")}</label>
          <input id="cl-email" type="email" className="input" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
        </div>
        <div>
          <label className="label" htmlFor="cl-phone">
            {t("common.phone")} <span className="text-slate-400">({t("common.optional")})</span>
          </label>
          <input id="cl-phone" className="input" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
        </div>
        <div>
          <label className="label" htmlFor="cl-notes">
            {t("clients.notes")} <span className="text-slate-400">({t("common.optional")})</span>
          </label>
          <textarea id="cl-notes" rows={2} className="input min-h-[56px]" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
          {t("common.cancel")}
        </button>
        <button
          type="button"
          className="btn-primary"
          disabled={pending || form.name.trim().length < 2 || !/.+@.+\..+/.test(form.email)}
          onClick={submit}
        >
          {pending ? t("common.loading") : t("common.create")}
        </button>
      </div>
    </div>
  );
}
