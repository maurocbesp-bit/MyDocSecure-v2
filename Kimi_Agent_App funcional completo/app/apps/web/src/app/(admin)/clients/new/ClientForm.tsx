"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClientAction } from "@/server/actions/clients";
import { CountrySelect } from "@/components/ui/CountrySelect";
import type { ClientFieldsConfig, CustomField } from "@mydocsecure/shared";
import type { Client } from "@mydocsecure/database";

interface ClientFormProps {
  config: ClientFieldsConfig;
  initialData?: Partial<Client> & { customFields?: Record<string, string> };
}

export function ClientForm({ config, initialData }: ClientFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    email: initialData?.email ?? "",
    phone: initialData?.phone ?? "",
    organization: initialData?.organization ?? "",
    country: initialData?.country ?? "",
    notes: initialData?.notes ?? "",
    customFields: initialData?.customFields ?? {},
  });

  const [state, submitAction, isPending] = useActionState(
    async (_prev: unknown) => {
      const result = await createClientAction({
        name: form.name,
        email: form.email,
        phone: form.phone,
        organization: form.organization,
        country: form.country,
        notes: form.notes,
        customFields: form.customFields,
      });

      if (result.ok) {
        router.push("/clients?success=client-created");
        return { ok: true };
      }
      return result;
    },
    null
  );

  const update = (field: keyof typeof form, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
  };

  const updateCustomField = (key: string, value: string) => {
    setForm((p) => ({
      ...p,
      customFields: { ...p.customFields, [key]: value },
    }));
  };

  const renderCustomField = (field: CustomField) => {
    const value = form.customFields[field.key] ?? "";
    if (field.type === "select" && field.options && field.options.length > 0) {
      return (
        <select
          value={value}
          onChange={(e) => updateCustomField(field.key, e.target.value)}
          className="input w-full"
        >
          <option value="">Seleccionar</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }
    return (
      <input
        type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
        value={value}
        onChange={(e) => updateCustomField(field.key, e.target.value)}
        className="input w-full"
      />
    );
  };

  const errorMessage = state && "error" in state ? state.error : undefined;

  return (
    <form action={submitAction} className="mx-auto flex max-w-[600px] flex-col gap-5">
      {errorMessage && (
        <div className="rounded-mdl bg-danger-50 p-3 text-danger">{errorMessage}</div>
      )}

      <div>
        <label htmlFor="name" className="label">
          Nombre completo *
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className="input w-full"
          required
          minLength={2}
        />
      </div>

      <div>
        <label htmlFor="email" className="label">
          Correo electrónico *
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="input w-full"
          required
        />
      </div>

      {config.phoneEnabled && (
        <div>
          <label htmlFor="phone" className="label">
            Teléfono
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+XX XXX XXX XXX"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className="input w-full"
            minLength={8}
          />
        </div>
      )}

      {config.organizationEnabled && (
        <div>
          <label htmlFor="organization" className="label">
            Empresa / Organización
          </label>
          <input
            id="organization"
            name="organization"
            type="text"
            value={form.organization}
            onChange={(e) => update("organization", e.target.value)}
            className="input w-full"
          />
        </div>
      )}

      {config.countryEnabled && (
        <div>
          <label htmlFor="country" className="label">
            País
          </label>
          <CountrySelect value={form.country} onChange={(v) => update("country", v)} />
        </div>
      )}

      {config.notesEnabled && (
        <div>
          <label htmlFor="notes" className="label">
            Notas
          </label>
          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            maxLength={500}
            rows={4}
            className="input w-full"
          />
          <p className="mt-1 text-right text-xs text-slate-500">
            {form.notes.length} / 500
          </p>
        </div>
      )}

      {config.customFields
        .filter((f) => f.enabled)
        .map((field) => (
          <div key={field.key}>
            <label className="label">{field.label}</label>
            {renderCustomField(field)}
          </div>
        ))}

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isPending} className="btn btn-primary">
          {isPending ? "Guardando..." : "Guardar cliente"}
        </button>
        <Link href="/clients" className="btn btn-secondary">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
