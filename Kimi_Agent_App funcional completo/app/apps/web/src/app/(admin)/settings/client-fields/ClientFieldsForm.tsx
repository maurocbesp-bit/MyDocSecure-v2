"use client";

import { useState, useActionState } from "react";
import { updateCompanyClientFieldsConfigAction } from "@/server/actions/clients";
import type { ClientFieldsConfig, CustomField } from "@mydocsecure/shared";

const FIELD_TYPES: Array<{ value: CustomField["type"]; label: string }> = [
  { value: "text", label: "Texto" },
  { value: "number", label: "Número" },
  { value: "date", label: "Data" },
  { value: "select", label: "Select" },
];

const OPTIONAL_FIELDS = [
  { key: "phoneEnabled", label: "Teléfono" },
  { key: "organizationEnabled", label: "Empresa / Organización" },
  { key: "countryEnabled", label: "País" },
  { key: "notesEnabled", label: "Notas" },
] as const;

interface ClientFieldsFormProps {
  initialConfig: ClientFieldsConfig;
}

export function ClientFieldsForm({ initialConfig }: ClientFieldsFormProps) {
  const [config, setConfig] = useState(initialConfig);

  const [state, submitAction, isPending] = useActionState(
    async (_prev: unknown) => {
      return updateCompanyClientFieldsConfigAction(config);
    },
    null
  );

  const toggleOptional = (key: keyof ClientFieldsConfig) => {
    setConfig((p) => ({ ...p, [key]: !p[key as keyof ClientFieldsConfig] }));
  };

  const addCustomField = () => {
    if (config.customFields.length >= 3) return;
    setConfig((p) => ({
      ...p,
      customFields: [
        ...p.customFields,
        {
          key: `custom_${p.customFields.length + 1}`,
          label: "",
          type: "text",
          enabled: true,
          options: [],
        },
      ],
    }));
  };

  const updateCustomField = (
    index: number,
    updates: Partial<CustomField>
  ) => {
    setConfig((p) => ({
      ...p,
      customFields: p.customFields.map((f, i) =>
        i === index ? { ...f, ...updates } : f
      ),
    }));
  };

  const removeCustomField = (index: number) => {
    setConfig((p) => ({
      ...p,
      customFields: p.customFields.filter((_, i) => i !== index),
    }));
  };

  const success = state && "ok" in state && state.ok;
  const error = state && "ok" in state && !state.ok ? state.error : undefined;

  return (
    <form action={submitAction} className="space-y-8">
      {success && (
        <div className="rounded-mdl bg-success-50 p-3 text-success">
          Configuración guardada correctamente
        </div>
      )}
      {error && (
        <div className="rounded-mdl bg-danger-50 p-3 text-danger">{error}</div>
      )}

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">Campos opcionales</h2>
        <p className="text-sm text-slate-600">
          Activa o desactiva los campos globales que aparecen en el formulario de cliente.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {OPTIONAL_FIELDS.map((field) => (
            <label
              key={field.key}
              className="flex items-center gap-3 rounded-mdl border p-3"
            >
              <input
                type="checkbox"
                checked={!!config[field.key as keyof ClientFieldsConfig]}
                onChange={() => toggleOptional(field.key as keyof ClientFieldsConfig)}
                className="h-5 w-5"
              />
              <span>{field.label}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Campos personalizados</h2>
          <button
            type="button"
            onClick={addCustomField}
            disabled={config.customFields.length >= 3}
            className="btn btn-secondary text-sm"
          >
            Añadir campo
          </button>
        </div>
        <p className="text-sm text-slate-600">
          Puedes añadir hasta 3 campos extra. Aparecerán en el formulario de cliente y en la lista.
        </p>

        {config.customFields.length === 0 && (
          <p className="text-sm text-slate-500">No hay campos personalizados.</p>
        )}

        <div className="space-y-4">
          {config.customFields.map((field, index) => (
            <div
              key={field.key}
              className="rounded-mdl border p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-medium">Campo {index + 1}</span>
                <button
                  type="button"
                  onClick={() => removeCustomField(index)}
                  className="text-sm text-danger hover:underline"
                >
                  Eliminar
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Etiqueta</label>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) =>
                      updateCustomField(index, { label: e.target.value })
                    }
                    placeholder="Ej: ID interno"
                    className="input w-full"
                  />
                </div>

                <div>
                  <label className="label">Tipo</label>
                  <select
                    value={field.type}
                    onChange={(e) =>
                      updateCustomField(index, {
                        type: e.target.value as CustomField["type"],
                      })
                    }
                    className="input w-full"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {field.type === "select" && (
                <div className="mt-3">
                  <label className="label">Opciones (separadas por coma)</label>
                  <input
                    type="text"
                    value={field.options?.join(", ") ?? ""}
                    onChange={(e) =>
                      updateCustomField(index, {
                        options: e.target.value
                          .split(",")
                          .map((o) => o.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Opción 1, Opción 2, Opción 3"
                    className="input w-full"
                  />
                </div>
              )}

              <label className="mt-3 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={field.enabled}
                  onChange={(e) =>
                    updateCustomField(index, { enabled: e.target.checked })
                  }
                  className="h-4 w-4"
                />
                Activo
              </label>
            </div>
          ))}
        </div>
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={isPending} className="btn btn-primary">
          {isPending ? "Guardando..." : "Guardar configuración"}
        </button>
      </div>
    </form>
  );
}
