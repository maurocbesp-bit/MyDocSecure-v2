# MyDocSecure

Plataforma SaaS multi-tenant de gestão documental entre empresas e clientes.
Uma **ponte documental** — não armazenamento: a empresa solicita, o cliente envia
por um link seguro sem senha, a equipe revisa e aprova. Tudo auditado.

## Stack

- **Next.js 15** (App Router, Server Components, Server Actions)
- **PostgreSQL local sem Supabase** — PGlite (PostgreSQL real embarcado) por padrão;
  basta definir `DATABASE_URL` para usar um PostgreSQL externo em produção
- **Drizzle ORM** + migrações SQL versionadas (`packages/database/drizzle`)
- **Tailwind CSS** — MyDocSecure Design Language (MDL), tema "Calm Enterprise"
- **i18n** PT/ES/EN com detecção automática + seletor
- Monorepo com npm workspaces

## Estrutura

```
apps/web            Aplicação Next.js (landing, admin, portal do cliente, APIs)
packages/database   Schema Drizzle, client PGlite/PG, seed, criptografia
packages/shared     Tipos, constantes, permissões, planos, dicionários i18n, Zod
packages/config     tsconfig base
```

## Quick start

```bash
npm install
npm run db:seed     # cria dados de demonstração
npm run dev         # http://localhost:3000
```

### Contas de demonstração

| Papel | Login | Senha |
|---|---|---|
| Super Admin (plataforma) | `admin@mydocsecure.dev` | `admin12345` |
| Admin — Bufete Pérez | `demo@bufeteperez.com` | `demo12345` |
| Operador — Bufete Pérez | `ana@bufeteperez.com` | `demo12345` |
| Admin — Gestoría López | `laura@gestorialopez.com` | `demo12345` |

O link do portal do cliente (magic link) aparece no detalhe de cada caso
(botão "Copiar link").

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `DATABASE_URL` | — | Se definido, usa PostgreSQL externo; senão usa PGlite local |
| `PGLITE_DATA_DIR` | `./data/pglite` | Diretório do banco PGlite |
| `STORAGE_DIR` | `./data/storage` | Diretório dos arquivos (`/companyId/clientId/caseId/`) |
| `APP_SECRET` | valor dev | Chave AES-256 para cifrar tokens de portal (troque em produção!) |
| `APP_BASE_URL` | detectado | Base pública para links do portal (fallback: host da requisição) |

## Deploy (Docker)

```bash
docker build -t mydocsecure .
docker run -p 3000:3000 -v mds-data:/app/data mydocsecure
```

## Segurança (resumo)

- Sessões com hash SHA-256 em banco, cookie `httpOnly` + `SameSite=Lax`
- Senhas com scrypt (parâmetros fortes, salt único)
- Magic links do portal: token aleatório 256-bit, validade 30 dias, revogável
- Isolamento multi-tenant aplicado em todas as consultas (`companyId`)
- Auditoria imutável (quem, o quê, quando, onde) em todas as ações sensíveis
- Upload validado por MIME + extensão + tamanho por plano; download autorizado
- Headers de segurança (X-Frame-Options, nosniff, Referrer-Policy)
