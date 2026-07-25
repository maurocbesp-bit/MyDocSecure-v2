# Design: Página dedicada `/clients/new` + importação CSV + campos customizáveis

## Status

Aprovado pelo usuário em 23/07/2026.

## Contexto

Atualmente o Painel e a página `/clients` abrem um modal pequeno e pouco espaçoso para cadastrar clientes. A experiência é ruim e limitada. Este design propõe uma página dedicada `/clients/new`, funcionalidade de duplicar clientes, importação via CSV e campos customizáveis configuráveis por empresa.

## Decisões-chave

- **Persistência:** usar backend real existente (PostgreSQL/Drizzle + Server Actions), conforme aprovado.
- **Campos customizáveis:** armazenados em coluna JSONB na tabela `clients` e configuração em JSONB na tabela `companies`.
- **Configuração de campos:** por empresa.
- **Lista de países:** array hardcoded de países ISO 3166 em `packages/shared/src/constants.ts`.
- **Internacionalização:** novos textos integrados ao sistema i18n existente.
- **Toast/flash messages:** query param + banner inline na página `/clients`.
- **Importação CSV:** modal inline na página `/clients`.
- **Responsividade:** desktop-first para área admin (desktop/tablet); portal do cliente continua mobile-first.

## 1. Schema e Data Model

### Mudanças no banco (Drizzle)

**Tabela `clients` (`packages/database/src/schema.ts`)**

Adicionar colunas:

- `organization` text — Empresa / Organização
- `country` varchar(2) — código ISO alpha-2
- `customFields` jsonb — valores dos campos customizados ativos

**Tabela `companies` (`packages/database/src/schema.ts`)**

Adicionar coluna:

- `clientFieldsConfig` jsonb — configuração dos campos de cliente da empresa

Estrutura do JSONB:

```ts
{
  phoneEnabled: boolean;
  organizationEnabled: boolean;
  countryEnabled: boolean;
  notesEnabled: boolean;
  customFields: Array<{
    key: string;
    label: string;
    type: "text" | "number" | "date" | "select";
    options?: string[]; // apenas quando type === "select"
    enabled: boolean;
  }>;
}
```

### Zod schemas (`packages/shared/src/schemas.ts`)

- `clientCreateSchema` atualizado com campos opcionais + validação de email.
- `clientFieldsConfigSchema` para validar configuração por empresa.
- `customFieldValueSchema` para validar valores dos custom fields.

### Migrations

- Nova migration Drizzle (`drizzle/0002_...`) adicionando as colunas.
- Configuração inicial: todos os campos opcionais ativados por padrão para empresas existentes.

## 2. Rotas e Componentes

### Novas rotas

- `/clients/new` — criação de cliente
- `/clients/new?duplicate=<id>` — duplicação de cliente existente
- `/settings/client-fields` — configuração de campos customizáveis

### Novos componentes

- `apps/web/src/app/(admin)/clients/new/page.tsx` — Server Component com breadcrumb e layout
- `apps/web/src/app/(admin)/clients/new/ClientForm.tsx` — Client Component com formulário controlado
- `apps/web/src/app/(admin)/clients/import/CSVImportModal.tsx` — modal inline de importação
- `apps/web/src/app/(admin)/settings/client-fields/page.tsx` — configuração de campos
- `apps/web/src/components/ui/CSVUploader.tsx` — drag-and-drop reutilizável
- `apps/web/src/components/ui/CountrySelect.tsx` — select de países reutilizável

### Modificações

- `app/(admin)/clients/page.tsx` — links para `/clients/new`, botão "Importar CSV", ícone de duplicar por linha, banner de flash message
- `app/(admin)/dashboard/page.tsx` — botão "Nuevo cliente" vai direto para `/clients/new`
- `app/(admin)/settings/page.tsx` — adicionar card/link para "Campos de cliente"
- Remover/deprecar modal antigo de `ClientForms.tsx`

### Layout `/clients/new`

- Título: "Nuevo cliente"
- Subtítulo: "Completa la información básica. Puedes añadir más detalles más adelante."
- Formulário de uma coluna, max-width 600px, centralizado
- Labels acima dos campos
- Botão "Guardar cliente" primário e "Cancelar" secundário
- Breadcrumb: Panel > Clientes > Nuevo cliente

## 3. Data Flow e Server Actions

### Server Actions

**`createClientAction(prev, formData)`** (`apps/web/src/server/actions/clients.ts`)

- Valida com `clientCreateSchema`
- Insere na tabela `clients` com `companyId` da sessão
- Trata unique constraint `(companyId, email)` com erro amigável
- Sucesso: redireciona para `/clients?success=client-created`

**`updateCompanyClientFieldsConfigAction(prev, formData)`**

- Recebe JSON da configuração
- Valida com `clientFieldsConfigSchema`
- Atualiza coluna `clientFieldsConfig` em `companies`

**`importClientsCSVAction(prev, formData)`**

- Recebe string CSV
- Faz parse com regex simples (suporta aspas)
- Valida cada linha (nome e email obrigatórios)
- Ignora linhas inválidas, retorna `{ imported: number, errors: string[] }`
- Insere válidas em batch
- Sucesso: redireciona para `/clients?success=clients-imported&count=N`

### Formulário

- `ClientForm.tsx` usa `useActionState` (padrão React 19)
- Campos controlados com `useState` para permitir pré-preenchimento
- `formAction` passado para `<form>`

### Duplicação

- `/clients/new?duplicate=<id>` busca cliente e passa como `initialData`
- Nome vem com sufixo " (copia)" (via i18n)
- Email fica vazio

### Flash messages

- `/clients/page.tsx` lê `searchParams.success` e `searchParams.count`
- Exibe banner inline
- Client Component limpa query params via `history.replaceState` após exibir

## 4. Importação CSV (modal inline)

**Trigger:** botão "Importar CSV" ao lado de "Nuevo cliente" em `/clients`.

### Modal `CSVImportModal`

- Drag-and-drop ou input file para `.csv`
- Link para baixar template CSV (colunas: `nombre, email, telefono, empresa, pais, notas`)
- Preview das 3 primeiras linhas em tabela
- Botão "Importar X clientes"

### Validações

- Cabeçalhos aceitos: `nombre, email, telefono, empresa, pais, notas`
- `nombre` e `email` obrigatórios por linha
- Email validado com mesmo regex do formulário
- Telefone mínimo 8 caracteres se preenchido
- `pais` validado contra lista ISO se preenchido

### Resultado

- Linhas inválidas ignoradas
- Relatório de erros no modal (ex: "Fila 5: email inválido")
- Após importação: redirect `/clients?success=clients-imported&count=N`

## 5. Campos Customizáveis e Configuração

### Página `/settings/client-fields`

- Título: "Campos de cliente"
- Subtítulo explicando impacto na empresa

### Campos opcionais globais

Toggles para ativar/desativar:

- Teléfono
- Empresa / Organización
- País
- Notas

Todos ativados por padrão.

### Campos customizados (máx. 3)

- Toggle global "Ativar campos customizados"
- Para cada campo:
  - Label personalizado
  - Tipo: texto, número, data, select
  - Se select: opções separadas por vírgula
  - Toggle individual

### Impacto

- Formulário `/clients/new` renderiza apenas campos ativados
- Listagem `/clients` exibe colunas para cada campo customizado ativo
- Valores salvos em `customFields` jsonb no cliente

## 6. Validações, Erros e Responsividade

### Validações

- `nombre`: mínimo 2 caracteres, obrigatório
- `email`: obrigatório, regex RFC 5322 simplificado (ex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`), único por empresa
- `telefono`: mínimo 8 caracteres se preenchido
- `notas`: máximo 500 caracteres, contador "X / 500"
- `pais`: opcional, validado contra lista ISO
- Custom fields: validação por tipo

### Erros

- Erros de validação abaixo de cada campo
- Email duplicado: mensagem específica
- Erro genérico do servidor: banner vermelho no topo

### Responsividade (desktop-first para admin)

- Otimizado para desktop (1280px+)
- Tablet (768px–1279px): layout adaptado proporcionalmente
- Mobile (<768px): funciona, mas não é prioridade
- Modal CSV: max-width 720px em desktop, ajusta para tablet

### Acessibilidade

- Labels `htmlFor`, foco visível, erros com `aria-describedby`

## 7. Testes e Verificação

### Fluxos a testar

1. **Criação:** acessar `/clients/new` via Painel e `/clients`; salvar cliente válido; validar erros.
2. **Duplicação:** clicar "Duplicar"; verificar nome "(copia)" e email vazio; salvar.
3. **Importação CSV:** baixar template, importar com linhas válidas/inválidas; verificar relatório e redirect.
4. **Campos customizáveis:** desativar campo opcional; adicionar campo customizado; verificar form e listagem.
5. **Persistência:** recarregar configuração; criar cliente em nova aba.

## Arquivos para criar/modificar

### Criar

- `apps/web/src/app/(admin)/clients/new/page.tsx`
- `apps/web/src/app/(admin)/clients/new/ClientForm.tsx`
- `apps/web/src/app/(admin)/clients/import/CSVImportModal.tsx`
- `apps/web/src/app/(admin)/settings/client-fields/page.tsx`
- `apps/web/src/components/ui/CSVUploader.tsx`
- `apps/web/src/components/ui/CountrySelect.tsx`
- `packages/shared/src/constants.ts` (lista de países)
- `packages/database/drizzle/0002_add_client_fields.sql` (gerada via `npm run db:generate`)

### Modificar

- `packages/database/src/schema.ts`
- `packages/shared/src/schemas.ts`
- `packages/shared/src/i18n/` (dicionários)
- `apps/web/src/server/actions/clients.ts`
- `apps/web/src/app/(admin)/clients/page.tsx`
- `apps/web/src/app/(admin)/dashboard/page.tsx`
- `apps/web/src/app/(admin)/settings/page.tsx`
- `apps/web/src/components/ClientForms.tsx` (remover/deprecar modal)
- `apps/web/src/app/globals.css` (se necessário)
