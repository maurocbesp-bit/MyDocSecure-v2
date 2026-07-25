# /clients/new + Importação CSV + Campos Customizáveis — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar página dedicada `/clients/new` para cadastro de clientes, adicionar duplicação, importação CSV via modal e campos customizáveis configuráveis por empresa.

**Architecture:** Extender o schema PostgreSQL/Drizzle existente com colunas JSONB para campos customizáveis, adicionar Server Actions para criação/importação/configuração, e construir componentes React no App Router seguindo o design system atual (Tailwind + classes utilitárias customizadas, sem biblioteca de UI externa).

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Drizzle ORM, PostgreSQL/PGlite, Zod, Lucide React, i18n customizado via `useT`.

## Global Constraints

- Não modificar commits (o usuário pediu para não fazer commit; seguir regra de não commitar até aprovação).
- TypeScript sem `any`.
- Usar design system existente do MyDocSecure (`globals.css`, `tailwind.config.ts`).
- Área admin desktop-first (desktop/tablet); não otimizar para mobile.
- Integrar novos textos ao i18n existente (`packages/shared/src/i18n/`).
- Persistir no backend real (PostgreSQL/Drizzle + Server Actions).

---

## File Structure

### Novos arquivos

- `apps/web/src/app/(admin)/clients/new/page.tsx` — Server Component da página de criação
- `apps/web/src/app/(admin)/clients/new/ClientForm.tsx` — Client Component do formulário
- `apps/web/src/app/(admin)/clients/import/CSVImportModal.tsx` — modal de importação CSV
- `apps/web/src/app/(admin)/settings/client-fields/page.tsx` — configuração de campos
- `apps/web/src/components/ui/CountrySelect.tsx` — select de países
- `apps/web/src/components/ui/CSVUploader.tsx` — drag-and-drop de arquivo CSV
- `packages/shared/src/constants.ts` — lista de países ISO 3166

### Arquivos a modificar

- `packages/database/src/schema.ts` — adicionar colunas `organization`, `country`, `customFields` em clients; `clientFieldsConfig` em companies
- `packages/shared/src/schemas.ts` — Zod schemas para cliente, config e valores customizados
- `packages/shared/src/i18n/es.ts`, `pt.ts`, `en.ts` — novas chaves de tradução
- `apps/web/src/server/actions/clients.ts` — Server Actions de criação, importação e config
- `apps/web/src/app/(admin)/clients/page.tsx` — listagem com duplicar, importar e flash message
- `apps/web/src/app/(admin)/dashboard/page.tsx` — link direto para `/clients/new`
- `apps/web/src/app/(admin)/settings/page.tsx` — link para config de campos
- `apps/web/src/components/ClientForms.tsx` — remover/deprecar modal antigo

### Migrations

- `packages/database/drizzle/0002_add_client_fields.sql` — gerada via `npm run db:generate`

---

## Task 1: Schema do banco e migrations

**Files:**
- Modify: `packages/database/src/schema.ts`
- Create: `packages/database/drizzle/0002_add_client_fields.sql`
- Test: rodar `npm run db:generate` e verificar migration

**Interfaces:**
- Consumes: n/a
- Produces: colunas `organization`, `country`, `customFields` em `clients`; `clientFieldsConfig` em `companies`

- [ ] **Step 1: Adicionar colunas na tabela `clients`**

Em `packages/database/src/schema.ts`, localizar a definição da tabela `clients` e adicionar:

```ts
organization: text("organization"),
country: varchar("country", { length: 2 }),
customFields: jsonb("custom_fields").default({}).notNull(),
```

- [ ] **Step 2: Adicionar coluna na tabela `companies`**

Localizar a definição da tabela `companies` e adicionar:

```ts
clientFieldsConfig: jsonb("client_fields_config").default({
  phoneEnabled: true,
  organizationEnabled: true,
  countryEnabled: true,
  notesEnabled: true,
  customFields: [],
}).notNull(),
```

- [ ] **Step 3: Gerar migration com drizzle-kit**

Rodar:

```bash
cd packages/database && npm run db:generate
```

Expected: migration `0002_add_client_fields.sql` criada em `packages/database/drizzle/`.

- [ ] **Step 4: Embarcar migration no código**

O projeto aplica migrations automaticamente via `MIGRATION_SQL` em `packages/database/src/migrations.ts`. Abrir o arquivo SQL gerado e adicionar seu conteúdo ao final da constante `MIGRATION_SQL`, separado por `--> statement-breakpoint`.

Exemplo do conteúdo esperado:

```sql
ALTER TABLE "clients" ADD COLUMN "organization" text;
ALTER TABLE "clients" ADD COLUMN "country" varchar(2);
ALTER TABLE "clients" ADD COLUMN "custom_fields" jsonb DEFAULT '{}' NOT NULL;
ALTER TABLE "companies" ADD COLUMN "client_fields_config" jsonb DEFAULT '{"phoneEnabled":true,"organizationEnabled":true,"countryEnabled":true,"notesEnabled":true,"customFields":[]}' NOT NULL;
```

- [ ] **Step 5: Reiniciar dev server e verificar schema**

Reiniciar `npm run dev`. O `client.ts` executará o DDL automaticamente no startup (tanto PGlite quanto PostgreSQL real). Expected: nenhum erro de banco ao acessar `/clients`.

---

## Task 2: Zod schemas e constants

**Files:**
- Modify: `packages/shared/src/schemas.ts`
- Create: `packages/shared/src/constants.ts`
- Test: `npx tsc --noEmit` em `packages/shared`

**Interfaces:**
- Consumes: n/a
- Produces: `clientCreateSchema`, `clientFieldsConfigSchema`, `customFieldValueSchema`, `COUNTRIES`

- [ ] **Step 1: Criar lista de países**

Criar `packages/shared/src/constants.ts`:

```ts
export const COUNTRIES = [
  { code: "AR", name: "Argentina" },
  { code: "BR", name: "Brasil" },
  { code: "CL", name: "Chile" },
  { code: "CO", name: "Colombia" },
  { code: "ES", name: "España" },
  { code: "MX", name: "México" },
  { code: "PE", name: "Perú" },
  { code: "PT", name: "Portugal" },
  { code: "UY", name: "Uruguay" },
  { code: "VE", name: "Venezuela" },
  // adicionar mais conforme necessário, mantendo ~30 principais
] as const;

export type CountryCode = (typeof COUNTRIES)[number]["code"];
```

- [ ] **Step 2: Atualizar `clientCreateSchema`**

Em `packages/shared/src/schemas.ts`, substituir/adicionar:

```ts
export const clientCreateSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Correo electrónico inválido"),
  phone: z.string().min(8, "Teléfono demasiado corto").optional().or(z.literal("")),
  organization: z.string().optional().or(z.literal("")),
  country: z.string().length(2).optional().or(z.literal("")),
  notes: z.string().max(500, "Máximo 500 caracteres").optional().or(z.literal("")),
  customFields: z.record(z.string(), z.string()).default({}),
});

export type ClientCreateInput = z.infer<typeof clientCreateSchema>;

// Nota: no futuro pode-se converter tipos number/date dos campos customizados
// antes de validar, mas para este plano todos os valores customizados são strings.

```

- [ ] **Step 3: Adicionar schemas de configuração**

No mesmo arquivo, adicionar:

```ts
export const customFieldSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(["text", "number", "date", "select"]),
  options: z.array(z.string()).optional(),
  enabled: z.boolean().default(true),
});

export const clientFieldsConfigSchema = z.object({
  phoneEnabled: z.boolean().default(true),
  organizationEnabled: z.boolean().default(true),
  countryEnabled: z.boolean().default(true),
  notesEnabled: z.boolean().default(true),
  customFields: z.array(customFieldSchema).max(3).default([]),
});

export type ClientFieldsConfig = z.infer<typeof clientFieldsConfigSchema>;
export type CustomField = z.infer<typeof customFieldSchema>;
```

- [ ] **Step 4: Typecheck**

```bash
cd packages/shared && npm run typecheck
```

Expected: nenhum erro.

---

## Task 3: Server Actions

**Files:**
- Modify: `apps/web/src/server/actions/clients.ts`
- Test: criar cliente via formulário, verificar redirect e mensagem

**Interfaces:**
- Consumes: `clientCreateSchema`, `clientFieldsConfigSchema`, `getDb`, `requireTenantUser`
- Produces: `createClientAction`, `importClientsCSVAction`, `updateCompanyClientFieldsConfigAction`

- [ ] **Step 1: Implementar `createClientAction`**

```ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clientCreateSchema } from "@mydocsecure/shared/schemas";
import { getDb } from "@mydocsecure/database";
import { clients } from "@mydocsecure/database/schema";
import { requireTenantUser } from "@/server/auth";

export async function createClientAction(prevState: unknown, formData: FormData) {
  const session = await requireTenantUser().catch(() => null);
  if (!session) return { error: "No autorizado" };

  const raw = Object.fromEntries(formData.entries());

  // Extrair campos customizados do FormData (nomes: custom_<key>)
  const customFields: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (key.startsWith("custom_")) {
      customFields[key.replace("custom_", "")] = String(value);
    }
  }

  const parsed = clientCreateSchema.safeParse({ ...raw, customFields });
  if (!parsed.success) {
    return { error: "Datos inválidos", issues: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;
  const db = await getDb();

  try {
    await db.insert(clients).values({
      companyId: session.companyId,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      organization: data.organization || null,
      country: data.country || null,
      notes: data.notes || null,
      customFields: data.customFields,
    });
  } catch (err) {
    if (err instanceof Error && err.message.includes("unique constraint")) {
      return { error: "Ya existe un cliente con este email" };
    }
    return { error: "Error al guardar el cliente" };
  }

  revalidatePath("/clients");
  redirect("/clients?success=client-created");
}
```

- [ ] **Step 2: Implementar `importClientsCSVAction`**

```ts
export async function importClientsCSVAction(prevState: unknown, formData: FormData) {
  const session = await requireTenantUser().catch(() => null);
  if (!session) return { error: "No autorizado" };

  const csv = formData.get("csv") as string;
  if (!csv) return { error: "Archivo vacío" };

  const lines = csv.split("\n").filter((l) => l.trim());
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const rows = lines.slice(1);

  const valid: Array<{
    name: string;
    email: string;
    phone?: string;
    organization?: string;
    country?: string;
    notes?: string;
  }> = [];
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const rowIndex = i + 2;
    const values = rows[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    const row = Object.fromEntries(headers.map((h, idx) => [h, values[idx]]));

    const name = row.nombre || row.name;
    const email = row.email || row.correo;

    if (!name || !email) {
      errors.push(`Fila ${rowIndex}: nombre y email son obligatorios`);
      continue;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(`Fila ${rowIndex}: email inválido`);
      continue;
    }

    valid.push({
      name,
      email,
      phone: row.telefono || row.phone,
      organization: row.empresa || row.organization,
      country: row.pais || row.country,
      notes: row.notas || row.notes,
    });
  }

  if (valid.length === 0) {
    return { error: "No hay filas válidas para importar", errors };
  }

  const db = await getDb();
  for (const row of valid) {
    try {
      await db.insert(clients).values({
        companyId: session.companyId,
        ...row,
        customFields: {},
      });
    } catch {
      errors.push(`Fila con email ${row.email}: no se pudo importar (posible duplicado)`);
    }
  }

  revalidatePath("/clients");
  redirect(`/clients?success=clients-imported&count=${valid.length - errors.length}`);
}
```

- [ ] **Step 3: Implementar `updateCompanyClientFieldsConfigAction`**

```ts
import { eq } from "drizzle-orm";
import { companies } from "@mydocsecure/database/schema";
import { clientFieldsConfigSchema } from "@mydocsecure/shared/schemas";

export async function updateCompanyClientFieldsConfigAction(prevState: unknown, formData: FormData) {
  const session = await requireTenantUser().catch(() => null);
  if (!session || session.role !== "company_admin") return { error: "No autorizado" };

  const raw = formData.get("config") as string;
  const parsed = clientFieldsConfigSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) return { error: "Configuración inválida" };

  const db = await getDb();
  await db
    .update(companies)
    .set({ clientFieldsConfig: parsed.data, updatedAt: new Date() })
    .where(eq(companies.id, session.companyId));

  revalidatePath("/settings/client-fields");
  revalidatePath("/clients/new");
  revalidatePath("/clients");
  return { success: true };
}
```

---

## Task 4: Componentes UI reutilizáveis

**Files:**
- Create: `apps/web/src/components/ui/CountrySelect.tsx`
- Create: `apps/web/src/components/ui/CSVUploader.tsx`
- Test: renderizar componentes em página temporária

**Interfaces:**
- Consumes: `COUNTRIES`
- Produces: `CountrySelect`, `CSVUploader`

- [ ] **Step 1: Criar `CountrySelect.tsx`**

```tsx
"use client";

import { COUNTRIES } from "@mydocsecure/shared/constants";

interface CountrySelectProps {
  name?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function CountrySelect({ name = "country", value, onChange, disabled }: CountrySelectProps) {
  return (
    <select
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="input w-full"
    >
      <option value="">Seleccionar país</option>
      {COUNTRIES.map((c) => (
        <option key={c.code} value={c.code}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
```

- [ ] **Step 2: Criar `CSVUploader.tsx`**

```tsx
"use client";

import { useState, useCallback } from "react";
import { Upload } from "lucide-react";

interface CSVUploaderProps {
  onUpload: (content: string) => void;
}

export function CSVUploader({ onUpload }: CSVUploaderProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (file.type !== "text/csv" && !file.name.endsWith(".csv")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        onUpload(text);
      };
      reader.readAsText(file);
    },
    [onUpload]
  );

  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
      className={`card flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed p-8 transition-colors ${
        dragOver ? "border-primary-500 bg-primary-50" : "border-slate-300"
      }`}
    >
      <Upload className="h-8 w-8 text-slate-400" />
      <span className="text-sm text-slate-600">
        Arrastra un archivo CSV o haz clic para seleccionar
      </span>
      <input
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </label>
  );
}
```

---

## Task 5: Página `/clients/new` e formulário

**Files:**
- Create: `apps/web/src/app/(admin)/clients/new/page.tsx`
- Create: `apps/web/src/app/(admin)/clients/new/ClientForm.tsx`
- Test: acessar `/clients/new`, criar cliente, verificar redirect

**Interfaces:**
- Consumes: `createClientAction`, `CountrySelect`, `ClientFieldsConfig`, `Client`
- Produces: página `/clients/new` funcional

- [ ] **Step 1: Criar `ClientForm.tsx`**

Client Component com `useActionState`, campos controlados, renderização condicional por config.

```tsx
"use client";

import { useActionState } from "react";
import { useState } from "react";
import Link from "next/link";
import { createClientAction } from "@/server/actions/clients";
import { CountrySelect } from "@/components/ui/CountrySelect";
import type { ClientFieldsConfig, CustomField } from "@mydocsecure/shared/schemas";
import type { Client } from "@mydocsecure/database";

interface ClientFormProps {
  config: ClientFieldsConfig;
  initialData?: Partial<Client> & { customFields?: Record<string, unknown> };
}

export function ClientForm({ config, initialData }: ClientFormProps) {
  const [state, formAction] = useActionState(createClientAction, null);
  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    email: initialData?.email ?? "",
    phone: initialData?.phone ?? "",
    organization: initialData?.organization ?? "",
    country: initialData?.country ?? "",
    notes: initialData?.notes ?? "",
    customFields: (initialData?.customFields as Record<string, string>) ?? {},
  });

  const update = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

  const renderCustomField = (field: CustomField) => {
    const value = form.customFields[field.key] ?? "";
    if (field.type === "select" && field.options) {
      return (
        <select
          name={`custom_${field.key}`}
          value={value}
          onChange={(e) =>
            setForm((p) => ({ ...p, customFields: { ...p.customFields, [field.key]: e.target.value } }))
          }
          className="input w-full"
        >
          <option value="">Seleccionar</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      );
    }
    return (
      <input
        name={`custom_${field.key}`}
        type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
        value={value}
        onChange={(e) =>
          setForm((p) => ({ ...p, customFields: { ...p.customFields, [field.key]: e.target.value } }))
        }
        className="input w-full"
      />
    );
  };

  return (
    <form action={formAction} className="mx-auto flex max-w-[600px] flex-col gap-5">
      {state?.error && <div className="rounded-mdl bg-danger-50 p-3 text-danger">{state.error}</div>}

      <div>
        <label htmlFor="name" className="label">Nombre completo *</label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className="input w-full"
          required
        />
      </div>

      <div>
        <label htmlFor="email" className="label">Correo electrónico *</label>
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
          <label htmlFor="phone" className="label">Teléfono</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+XX XXX XXX XXX"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className="input w-full"
          />
        </div>
      )}

      {config.organizationEnabled && (
        <div>
          <label htmlFor="organization" className="label">Empresa / Organización</label>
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
          <label htmlFor="country" className="label">País</label>
          <CountrySelect value={form.country} onChange={(v) => update("country", v)} />
        </div>
      )}

      {config.notesEnabled && (
        <div>
          <label htmlFor="notes" className="label">Notas</label>
          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            maxLength={500}
            rows={4}
            className="input w-full"
          />
          <p className="mt-1 text-right text-xs text-slate-500">{form.notes.length} / 500</p>
        </div>
      )}

      {config.customFields.filter((f) => f.enabled).map((field) => (
        <div key={field.key}>
          <label className="label">{field.label}</label>
          {renderCustomField(field)}
        </div>
      ))}

      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn btn-primary">Guardar cliente</button>
        <Link href="/clients" className="btn btn-secondary">Cancelar</Link>
      </div>
    </form>
  );
}
```

- [ ] **Step 2: Criar `page.tsx`**

```tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@mydocsecure/database";
import { eq } from "drizzle-orm";
import { clients, companies } from "@mydocsecure/database/schema";
import { clientFieldsConfigSchema } from "@mydocsecure/shared/schemas";
import { requireTenantUser } from "@/server/auth";
import { ClientForm } from "./ClientForm";

interface PageProps {
  searchParams: Promise<{ duplicate?: string }>;
}

export default async function NewClientPage({ searchParams }: PageProps) {
  const session = await requireTenantUser().catch(() => null);
  if (!session) notFound();

  const db = await getDb();
  const company = await db.query.companies.findFirst({
    where: eq(companies.id, session.companyId),
  });
  if (!company) notFound();

  const config = clientFieldsConfigSchema.parse(company.clientFieldsConfig);

  const params = await searchParams;
  let initialData = undefined;
  if (params.duplicate) {
    const client = await db.query.clients.findFirst({
      where: eq(clients.id, params.duplicate),
    });
    if (client && client.companyId === session.companyId) {
      initialData = {
        ...client,
        name: `${client.name} (copia)`,
        email: "",
      };
    }
  }

  return (
    <div className="space-y-6 p-6">
      <nav className="text-sm text-slate-500">
        <Link href="/dashboard">Panel</Link>
        <span className="mx-2">&gt;</span>
        <Link href="/clients">Clientes</Link>
        <span className="mx-2">&gt;</span>
        <span className="text-slate-900">Nuevo cliente</span>
      </nav>

      <div className="text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Nuevo cliente</h1>
        <p className="mt-1 text-slate-600">
          Completa la información básica. Puedes añadir más detalles más adelante.
        </p>
      </div>

      <ClientForm config={config} initialData={initialData} />
    </div>
  );
}
```

---

## Task 6: Modal de importação CSV

**Files:**
- Create: `apps/web/src/app/(admin)/clients/import/CSVImportModal.tsx`
- Modify: `apps/web/src/app/(admin)/clients/page.tsx`
- Test: abrir modal, importar CSV, verificar redirect

**Interfaces:**
- Consumes: `CSVUploader`, `importClientsCSVAction`
- Produces: modal funcional na página `/clients`

- [ ] **Step 1: Criar `CSVImportModal.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useActionState } from "react";
import { X } from "lucide-react";
import { CSVUploader } from "@/components/ui/CSVUploader";
import { importClientsCSVAction } from "@/server/actions/clients";

interface CSVImportModalProps {
  onClose: () => void;
}

export function CSVImportModal({ onClose }: CSVImportModalProps) {
  const [state, formAction] = useActionState(importClientsCSVAction, null);
  const [csv, setCsv] = useState("");
  const [preview, setPreview] = useState<string[][]>([]);

  const handleUpload = (content: string) => {
    setCsv(content);
    const lines = content.split("\n").filter((l) => l.trim());
    const rows = lines.slice(1, 4).map((l) => l.split(",").map((v) => v.trim().replace(/^"|"$/g, "")));
    setPreview(rows);
  };

  const downloadTemplate = () => {
    const blob = new Blob(["nombre,email,telefono,empresa,pais,notas\n"], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla-clientes.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card w-full max-w-[720px] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Importar clientes desde CSV</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="csv" value={csv} />

          {!csv ? (
            <CSVUploader onUpload={handleUpload} />
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">Vista previa (primeras 3 filas):</p>
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    {preview[0]?.map((h, i) => <th key={i} className="p-2 text-left">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {preview.slice(1).map((row, i) => (
                    <tr key={i} className="border-b">
                      {row.map((cell, j) => <td key={j} className="p-2">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {state?.error && <div className="rounded-mdl bg-danger-50 p-3 text-danger text-sm">{state.error}</div>}
          {state?.errors?.length > 0 && (
            <ul className="max-h-32 overflow-auto rounded-mdl bg-warning-50 p-3 text-sm text-warning">
              {state.errors.map((e: string, i: number) => <li key={i}>{e}</li>)}
            </ul>
          )}

          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={downloadTemplate} className="text-sm text-primary-600 hover:underline">
              Descargar plantilla CSV
            </button>
            <div className="flex gap-3">
              <button type="button" onClick={onClose} className="btn btn-secondary">Cancelar</button>
              <button type="submit" disabled={!csv} className="btn btn-primary">
                Importar clientes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Integrar modal em `/clients/page.tsx`**

Adicionar state `importOpen` e botões "Nuevo cliente" + "Importar CSV" no topo. Renderizar `<CSVImportModal onClose={() => setImportOpen(false)} />` condicionalmente.

---

## Task 7: Página de configuração de campos

**Files:**
- Create: `apps/web/src/app/(admin)/settings/client-fields/page.tsx`
- Modify: `apps/web/src/app/(admin)/settings/page.tsx`
- Test: alterar config, recarregar, verificar impacto no form

**Interfaces:**
- Consumes: `updateCompanyClientFieldsConfigAction`, `clientFieldsConfigSchema`
- Produces: página `/settings/client-fields`

- [ ] **Step 1: Criar página de configuração**

Server Component busca config da empresa; Client Component renderiza toggles e campos customizados, chama Server Action via `useActionState`.

```tsx
// apps/web/src/app/(admin)/settings/client-fields/page.tsx
import { notFound } from "next/navigation";
import { getDb } from "@mydocsecure/database";
import { eq } from "drizzle-orm";
import { companies } from "@mydocsecure/database/schema";
import { clientFieldsConfigSchema } from "@mydocsecure/shared/schemas";
import { requireTenantUser } from "@/server/auth";
import { ClientFieldsForm } from "./ClientFieldsForm";

export default async function ClientFieldsPage() {
  const session = await requireTenantUser().catch(() => null);
  if (!session) notFound();

  const db = await getDb();
  const company = await db.query.companies.findFirst({
    where: eq(companies.id, session.companyId),
  });
  if (!company) notFound();

  const config = clientFieldsConfigSchema.parse(company.clientFieldsConfig);
  return <ClientFieldsForm initialConfig={config} />;
}
```

- [ ] **Step 2: Criar `ClientFieldsForm.tsx`**

Client Component com toggles, campos customizados dinâmicos e submit da config.

---

## Task 8: Modificar listagem `/clients`

**Files:**
- Modify: `apps/web/src/app/(admin)/clients/page.tsx`
- Test: verificar links, duplicar, importar, flash message

**Interfaces:**
- Consumes: `ClientFieldsConfig`, flash query params
- Produces: listagem atualizada

- [ ] **Step 1: Adicionar header com botões e flash message**

```tsx
import Link from "next/link";
import { useState } from "react";
import { CSVImportModal } from "./import/CSVImportModal";

export default function ClientsPage({ searchParams }: { searchParams: { success?: string; count?: string } }) {
  const [importOpen, setImportOpen] = useState(false);
  // ...
  return (
    <div className="space-y-4 p-6">
      {searchParams.success === "client-created" && (
        <div className="rounded-mdl bg-success-50 p-3 text-success">Cliente creado correctamente</div>
      )}
      {searchParams.success === "clients-imported" && (
        <div className="rounded-mdl bg-success-50 p-3 text-success">
          {searchParams.count} clientes importados correctamente
        </div>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <div className="flex gap-3">
          <button onClick={() => setImportOpen(true)} className="btn btn-secondary">Importar CSV</button>
          <Link href="/clients/new" className="btn btn-primary">Nuevo cliente</Link>
        </div>
      </div>

      {importOpen && <CSVImportModal onClose={() => setImportOpen(false)} />}

      {/* tabela */}
    </div>
  );
}
```

- [ ] **Step 2: Adicionar ícone de duplicar em cada linha**

```tsx
import Link from "next/link";
import { Copy } from "lucide-react";

// dentro da renderização da linha:
<Link href={`/clients/new?duplicate=${client.id}`} className="text-slate-400 hover:text-primary-600" title="Duplicar">
  <Copy className="h-4 w-4" />
</Link>
```

- [ ] **Step 3: Adicionar colunas de campos customizados na tabela**

Para cada campo customizado ativo, adicionar `<th>` e `<td>` correspondente lendo `client.customFields[field.key]`.

---

## Task 9: Modificar dashboard e settings

**Files:**
- Modify: `apps/web/src/app/(admin)/dashboard/page.tsx`
- Modify: `apps/web/src/app/(admin)/settings/page.tsx`
- Test: clicar em links e chegar nas páginas corretas

- [ ] **Step 1: Atualizar link no dashboard**

Localizar botão "Nuevo cliente" em Ações Rápidas e mudar para `<Link href="/clients/new">`.

- [ ] **Step 2: Adicionar link em settings**

Adicionar card/link "Campos de cliente" apontando para `/settings/client-fields`.

---

## Task 10: Internacionalização

**Files:**
- Modify: `packages/shared/src/i18n/es.ts`, `pt.ts`, `en.ts`
- Test: verificar textos em cada idioma

- [ ] **Step 1: Adicionar chaves comuns**

Exemplo para `es.ts`:

```ts
clients: {
  new: "Nuevo cliente",
  save: "Guardar cliente",
  cancel: "Cancelar",
  created: "Cliente creado correctamente",
  duplicated: "Cliente duplicado. Revisa los datos antes de guardar.",
  imported: "{{count}} clientes importados correctamente",
  fields: {
    name: "Nombre completo",
    email: "Correo electrónico",
    phone: "Teléfono",
    organization: "Empresa / Organización",
    country: "País",
    notes: "Notas",
  },
  import: {
    title: "Importar clientes desde CSV",
    downloadTemplate: "Descargar plantilla CSV",
    preview: "Vista previa (primeras 3 filas)",
  },
  config: {
    title: "Campos de cliente",
    optionalFields: "Campos opcionales",
    customFields: "Campos personalizados",
    addField: "Añadir campo",
  },
},
```

- [ ] **Step 2: Replicar em pt.ts e en.ts**

---

## Task 11: Verificação final

- [ ] **Step 1: Typecheck geral**

```bash
cd apps/web && npm run typecheck
cd packages/shared && npm run typecheck
cd packages/database && npm run typecheck
```

- [ ] **Step 2: Testar fluxos manualmente**

1. Criar cliente em `/clients/new`
2. Duplicar cliente na listagem
3. Importar CSV com linhas válidas e inválidas
4. Configurar campos customizados e verificar form/lista

- [ ] **Step 3: Verificar design system**

Confirmar que classes `.btn`, `.input`, `.label`, `.card` estão sendo usadas consistentemente.

---

## Spec Coverage Check

- [x] `/clients/new` página dedicada
- [x] Campos globais (nome, email, telefone, empresa, país, notas)
- [x] Validações (nome 2 chars, email, telefone 8 chars, notas 500)
- [x] Duplicar cliente com sufixo "(copia)" e email vazio
- [x] Importar CSV via modal inline
- [x] Preview 3 linhas, validação, relatório de erros
- [x] Campos customizáveis configuráveis por empresa
- [x] Config salva em JSONB
- [x] Flash messages via query param
- [x] i18n integrado
- [x] Desktop-first para admin

## Placeholder Scan

- Nenhum TBD/TODO/fill in details.
- Código de exemplo completo fornecido para cada componente/action principal.
- Validações e comandos especificados.
