# Arquitetura do Sistema — MyDocSecure

## Visão Geral

MyDocSecure é uma aplicação SaaS multi-tenant composta por:

```
┌─────────────────┐
│   Web App       │  Next.js (Admin + Portal do Cliente)
│   (Vercel)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   API / DB      │  Supabase (PostgreSQL + Auth + Storage)
│                 │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌────────┐
│ Storage│ │ Email  │
│ (S3)   │ │ (SMTP) │
└────────┘ └────────┘
```

## Blueprints

A arquitetura do sistema está sendo documentada no **Blueprint 6 — Arquitetura do Sistema**, que complementa:

- Blueprints 1-4: Experiência do profissional + Portal do Cliente + Filosofia de design
- Blueprint 5: Segurança, Privacidade e Confiança

## Stack Recomendada

| Camada | Tecnologia | Por quê |
|--------|------------|---------|
| Framework | Next.js 15+ (App Router) | Código real, Server Components, escalável |
| Banco/Auth/Storage | Supabase | RLS nativo, magic links, storage com criptografia |
| Hospedagem | Vercel | Deploy simples, performance global, build standalone |
| Monorepo | pnpm + Turborepo | Escalável, uma pessoa consegue manter |
| E-mail | Resend / Loops / SMTP | Notificações transacionais |
| ORM | Prisma ou Drizzle | Type-safe, migrations |

A decisão por Supabase deve ser explicada em linguagem de negócio:
> "Usamos Supabase porque reduz o tempo de implementação de multi-tenant e segurança de meses para dias, e permite que uma pessoa só gerencie o produto nos primeiros anos."

## Camadas

1. **Apresentação** — interface admin, portal do cliente, landing page.
2. **Aplicação** — casos de uso, orquestração de workflows.
3. **Domínio** — entidades, regras de negócio invariáveis.
4. **Infraestrutura** — persistência, storage, envio de e-mail, filas.

## Fluxo Multi-Tenant

Todas as requisições carregam o `companyId` do usuário autenticado. Todas as consultas ao banco filtram por `companyId`.

```
Request → Auth Middleware → Identificar Company → Filtrar Queries → Response
```

## Comunicação

- Cliente ↔ Servidor: Server Actions + API routes.
- Servidor ↔ Banco: ORM/Query builder.
- Servidor ↔ Storage: URLs pré-assinadas.
- Servidor ↔ E-mail: SMTP ou serviço de e-mail transacional.

## Escalabilidade

- Stateless por padrão.
- Uploads grandes usam URLs pré-assinadas para reduzir carga no servidor.
- Filas para processamento assíncrono de e-mails e notificações.

## Segurança

- **Autenticação em dois níveis:** profissionais (e-mail/senha + MFA opcional) e clientes (magic link sem senha).
- **Criptografia transparente:** documentos cifrados em repouso e em trânsito.
- **Isolamento por `companyId` em todas as camadas.**
- **Auditoria imutável** de todas as ações.
- **Backup automático** com testes de restauração periódicos.
- **Conformidade:** LGPD, GDPR desde o início.

## Deployment

- **Build standalone** no Next.js para evitar tela em branco.
- Deploy na Vercel com `output: 'standalone'`.
- Variáveis de ambiente gerenciadas na Vercel e Supabase.
- Ambientes: `development`, `staging`, `production`.
