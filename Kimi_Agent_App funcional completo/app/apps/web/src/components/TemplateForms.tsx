"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { createTemplateAction } from "@/server/actions/templates";
import { useT } from "./I18nProvider";

export function NewTemplateButton() {
  const { t } = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState("");

  const submit = () => {
    setError(null);
    const list = items
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);
    startTransition(async () => {
      const result = await createTemplateAction({ name: name.trim(), description: description.trim(), items: list });
      if (result.ok) {
        setOpen(false);
        setName("");
        setDescription("");
        setItems("");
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
        {t("templates.new")}
      </button>
    );
  }

  return (
    <div className="card fixed inset-x-4 top-20 z-50 mx-auto max-w-md p-6 shadow-lift sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">{t("templates.new")}</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label={t("common.close")} className="text-slate-400 hover:text-slate-700">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      {error && (
        <p role="alert" className="mb-3 rounded-mdl bg-danger-50 px-4 py-2.5 text-sm text-danger">{error}</p>
      )}
      <div className="space-y-3">
        <div>
          <label className="label" htmlFor="tp-name">{t("common.name")}</label>
          <input id="tp-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="tp-desc">
            {t("templates.description")} <span className="text-slate-400">({t("common.optional")})</span>
          </label>
          <input id="tp-desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="tp-items">{t("templates.items")}</label>
          <textarea
            id="tp-items"
            rows={5}
            className="input min-h-[120px]"
            placeholder={t("templates.itemsHint")}
            value={items}
            onChange={(e) => setItems(e.target.value)}
          />
          <p className="mt-1 text-xs text-slate-400">{t("templates.itemsHint")}</p>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
          {t("common.cancel")}
        </button>
        <button
          type="button"
          className="btn-primary"
          disabled={pending || name.trim().length < 2 || items.trim().length < 2}
          onClick={submit}
        >
          {pending ? t("common.loading") : t("common.create")}
        </button>
      </div>
    </div>
  );
}
