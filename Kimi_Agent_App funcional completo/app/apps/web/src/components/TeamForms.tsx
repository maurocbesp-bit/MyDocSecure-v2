"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, UserX, UserCheck } from "lucide-react";
import { inviteMemberAction, toggleUserStatusAction } from "@/server/actions/team";
import type { InternalRole } from "@mydocsecure/shared";
import { useT } from "./I18nProvider";

export function InviteMemberButton() {
  const { t } = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "operator" as InternalRole });

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const result = await inviteMemberAction(form);
      if (result.ok) {
        setOpen(false);
        setForm({ name: "", email: "", password: "", role: "operator" });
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
        {t("team.invite")}
      </button>
    );
  }

  return (
    <div className="card fixed inset-x-4 top-20 z-50 mx-auto max-w-md p-6 shadow-lift sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">{t("team.invite")}</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label={t("common.close")} className="text-slate-400 hover:text-slate-700">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      {error && (
        <p role="alert" className="mb-3 rounded-mdl bg-danger-50 px-4 py-2.5 text-sm text-danger">{error}</p>
      )}
      <div className="space-y-3">
        <div>
          <label className="label" htmlFor="tm-name">{t("common.name")}</label>
          <input id="tm-name" className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        </div>
        <div>
          <label className="label" htmlFor="tm-email">{t("common.email")}</label>
          <input id="tm-email" type="email" className="input" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
        </div>
        <div>
          <label className="label" htmlFor="tm-role">{t("team.role")}</label>
          <select
            id="tm-role"
            className="input"
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as InternalRole }))}
          >
            <option value="company_admin">{t("roles.company_admin")}</option>
            <option value="manager">{t("roles.manager")}</option>
            <option value="operator">{t("roles.operator")}</option>
            <option value="viewer">{t("roles.viewer")}</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="tm-pass">{t("team.initialPassword")}</label>
          <input
            id="tm-pass"
            type="text"
            minLength={8}
            className="input"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
          {t("common.cancel")}
        </button>
        <button
          type="button"
          className="btn-primary"
          disabled={pending || form.name.trim().length < 2 || !/.+@.+\..+/.test(form.email) || form.password.length < 8}
          onClick={submit}
        >
          {pending ? t("common.loading") : t("common.create")}
        </button>
      </div>
    </div>
  );
}

export function ToggleUserButton({ userId, active }: { userId: string; active: boolean }) {
  const { t } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await toggleUserStatusAction(userId);
          router.refresh();
        })
      }
      className="btn-secondary !min-h-[36px] px-3 py-1.5 text-xs"
    >
      {active ? <UserX className="h-3.5 w-3.5" aria-hidden /> : <UserCheck className="h-3.5 w-3.5" aria-hidden />}
      {active ? t("team.deactivate") : t("team.activate")}
    </button>
  );
}
