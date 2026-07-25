"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, FileText, Plus, Search, Trash2, UserPlus, Users } from "lucide-react";
import { createCaseAction } from "@/server/actions/cases";
import { useT } from "./I18nProvider";

export interface WizardTemplate {
  id: string;
  name: string;
  description: string;
  items: string[];
}

export interface WizardClient {
  id: string;
  name: string;
  email: string;
}

export function CaseWizard({
  templates,
  clients,
  defaultDueDays,
}: {
  templates: WizardTemplate[];
  clients: WizardClient[];
  defaultDueDays: number;
}) {
  const { t } = useT();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [templateId, setTemplateId] = useState<string | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [newClient, setNewClient] = useState({ name: "", email: "", phone: "" });
  const [clientMode, setClientMode] = useState<"existing" | "new">("existing");
  const [clientQuery, setClientQuery] = useState("");

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [newItem, setNewItem] = useState("");

  const filteredClients = useMemo(() => {
    const q = clientQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }, [clients, clientQuery]);

  const selectTemplate = (id: string | null) => {
    setTemplateId(id);
    const tpl = templates.find((x) => x.id === id);
    if (tpl) {
      setItems(tpl.items);
      setTitle(tpl.name);
    } else {
      setItems([]);
      setTitle("");
    }
  };

  const step2Valid =
    clientMode === "existing"
      ? clientId !== null
      : newClient.name.trim().length >= 2 && /.+@.+\..+/.test(newClient.email);

  const step3Valid = title.trim().length >= 3 && items.length > 0;

  const addItem = () => {
    const v = newItem.trim();
    if (v.length >= 2) {
      setItems((prev) => [...prev, v]);
      setNewItem("");
    }
  };

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const result = await createCaseAction({
        templateId,
        clientId: clientMode === "existing" ? clientId : null,
        newClient: clientMode === "new" ? newClient : null,
        title: title.trim(),
        dueDate,
        message: message.trim(),
        items,
      });
      if (result.ok && result.id) {
        router.push(`/cases/${result.id}?created=1`);
      } else {
        setError(t("error.generic"));
      }
    });
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progresso em vez de navegação (MDL) */}
      <ol className="mb-8 flex items-center gap-2" aria-label="Progresso">
        {[1, 2, 3].map((n) => (
          <li key={n} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                step > n
                  ? "bg-accent-600 text-white"
                  : step === n
                    ? "bg-primary-600 text-white"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {step > n ? <Check className="h-4 w-4" aria-hidden /> : n}
            </span>
            <span className={`h-1 flex-1 rounded-full ${step > n ? "bg-accent-600" : "bg-slate-100"}`} />
          </li>
        ))}
      </ol>

      {error && (
        <p role="alert" className="mb-4 rounded-mdl bg-danger-50 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      {step === 1 && (
        <section>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("wizard.step1.title")}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{t("wizard.step1.subtitle")}</p>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => selectTemplate(null)}
              className={`card flex w-full items-center gap-4 p-5 text-left transition-shadow hover:shadow-lift ${
                templateId === null ? "ring-2 ring-primary-600" : ""
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                <FileText className="h-5 w-5 text-slate-500" aria-hidden />
              </div>
              <div>
                <p className="font-medium text-slate-900">{t("wizard.step1.noTemplate")}</p>
                <p className="text-sm text-slate-400">{t("wizard.step1.noTemplate.desc")}</p>
              </div>
            </button>

            {templates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => selectTemplate(tpl.id)}
                className={`card flex w-full items-center gap-4 p-5 text-left transition-shadow hover:shadow-lift ${
                  templateId === tpl.id ? "ring-2 ring-primary-600" : ""
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
                  <FileText className="h-5 w-5 text-primary-600" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900">{tpl.name}</p>
                  {tpl.description && <p className="truncate text-sm text-slate-400">{tpl.description}</p>}
                </div>
                <span className="badge bg-slate-100 text-slate-500">
                  {tpl.items.length} {t("wizard.step1.documents")}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <button type="button" className="btn-primary" onClick={() => setStep(2)}>
              {t("common.next")}
              <ArrowRight className="h-4.5 w-4.5" aria-hidden />
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("wizard.step2.title")}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{t("wizard.step2.subtitle")}</p>

          <div className="mt-6 grid grid-cols-2 gap-2 rounded-mdl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setClientMode("existing")}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-medium ${
                clientMode === "existing" ? "bg-white text-slate-900 shadow-soft" : "text-slate-500"
              }`}
            >
              <Users className="h-4 w-4" aria-hidden />
              {t("wizard.step2.existing")}
            </button>
            <button
              type="button"
              onClick={() => setClientMode("new")}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-medium ${
                clientMode === "new" ? "bg-white text-slate-900 shadow-soft" : "text-slate-500"
              }`}
            >
              <UserPlus className="h-4 w-4" aria-hidden />
              {t("wizard.step2.newClient")}
            </button>
          </div>

          {clientMode === "existing" ? (
            <div className="mt-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" aria-hidden />
                <input
                  type="search"
                  value={clientQuery}
                  onChange={(e) => setClientQuery(e.target.value)}
                  placeholder={t("wizard.step2.search")}
                  aria-label={t("wizard.step2.search")}
                  className="input pl-11"
                />
              </div>
              <div className="mt-3 space-y-2">
                {filteredClients.length === 0 && (
                  <p className="card px-5 py-6 text-center text-sm text-slate-400">{t("wizard.step2.empty")}</p>
                )}
                {filteredClients.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setClientId(c.id)}
                    className={`card flex w-full items-center gap-4 p-4 text-left ${
                      clientId === c.id ? "ring-2 ring-primary-600" : ""
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">
                      {c.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{c.name}</p>
                      <p className="truncate text-sm text-slate-400">{c.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="card mt-4 space-y-4 p-5">
              <div>
                <label htmlFor="nc-name" className="label">{t("common.name")}</label>
                <input
                  id="nc-name"
                  className="input"
                  value={newClient.name}
                  onChange={(e) => setNewClient((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="nc-email" className="label">{t("common.email")}</label>
                <input
                  id="nc-email"
                  type="email"
                  className="input"
                  value={newClient.email}
                  onChange={(e) => setNewClient((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="nc-phone" className="label">
                  {t("common.phone")} <span className="text-slate-400">({t("common.optional")})</span>
                </label>
                <input
                  id="nc-phone"
                  className="input"
                  value={newClient.phone}
                  onChange={(e) => setNewClient((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-between">
            <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4.5 w-4.5" aria-hidden />
              {t("common.back")}
            </button>
            <button type="button" className="btn-primary" disabled={!step2Valid} onClick={() => setStep(3)}>
              {t("common.next")}
              <ArrowRight className="h-4.5 w-4.5" aria-hidden />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("wizard.step3.title")}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{t("wizard.step3.subtitle")}</p>

          <div className="card mt-6 space-y-5 p-5">
            <div>
              <label htmlFor="case-title" className="label">{t("wizard.step3.caseTitle")}</label>
              <input
                id="case-title"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="case-due" className="label">{t("wizard.step3.dueDate")}</label>
              <input
                id="case-due"
                type="date"
                className="input"
                min={new Date().toISOString().slice(0, 10)}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div>
              <span className="label">{t("wizard.step3.documents")}</span>
              <ul className="space-y-2">
                {items.map((item, idx) => (
                  <li key={`${item}-${idx}`} className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5">
                    <span className="flex-1 text-sm text-slate-700">{item}</span>
                    <button
                      type="button"
                      aria-label={t("common.delete")}
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <input
                  className="input"
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addItem();
                    }
                  }}
                  placeholder={t("wizard.step3.addDocument")}
                  aria-label={t("wizard.step3.addDocument")}
                />
                <button type="button" className="btn-secondary shrink-0" onClick={addItem}>
                  <Plus className="h-4.5 w-4.5" aria-hidden />
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="case-message" className="label">{t("wizard.step3.message")}</label>
              <textarea
                id="case-message"
                rows={3}
                className="input min-h-[80px] resize-y"
                placeholder={t("wizard.step3.messagePlaceholder")}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-8 flex justify-between">
            <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4.5 w-4.5" aria-hidden />
              {t("common.back")}
            </button>
            <button type="button" className="btn-primary" disabled={!step3Valid || pending} onClick={submit}>
              {pending ? t("common.loading") : t("wizard.step3.create")}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
