# Prompts Reutilizáveis — MyDocSecure

## Gerar uma Feature

```text
Implemente [descrição da feature] no MyDocSecure seguindo as regras de negócio em docs/01-business/ e a arquitetura em docs/02-architecture/.

Critérios:
- Respeite o isolamento multi-tenant (companyId em todas as queries).
- Use Server Components por padrão e Client Components apenas quando necessário.
- Siga o MyDocSecure Design Language (Calm Enterprise, Mobile First).
- Adicione testes unitários/integração.
- Atualize a documentação se comportamentos mudarem.
- Faça mudanças mínimas e focadas.
```

## Corrigir um Bug

```text
Investigue e corrija o bug: [descrição].

Siga o fluxo de debugging sistemático.
Verifique logs, reproduza o problema e escreva um teste que falha antes da correção.

Restrições:
- Não altere comportamentos não relacionados.
- Mantenha o isolamento multi-tenant.
- Atualize testes se necessário.
```

## Refatorar Código

```text
Refatore [arquivo/módulo] para [objetivo].

Restrições:
- Não altere comportamentos observáveis.
- Mantenha compatibilidade de interfaces públicas.
- Adicione/atualize testes.
- Simplifique, não complique.
```

## Atualizar Documentação

```text
Atualize a documentação em docs/ para refletir [mudança].

Garanta consistência entre arquivos e remova informações desatualizadas.
```

## Criar Spoiler Funcional (HTML único)

```text
Crie um spoiler funcional do MyDocSecure em um único arquivo HTML.

Requisitos:
- SPA com router hash-based (#/dashboard, #/portal/{token}, #/audit, #/trust-center).
- Dados mockados em localStorage com seed inicial.
- Duas personas: Empresa (dashboard) e Cliente (portal sem senha).
- i18n PT/ES/EN.
- Mobile-first, acessível, botões grandes no mobile.
- Auditoria imutável simulada (não permitir deletar logs).
- Upload mockado com FileReader, barra de progresso e celebração ao completar.
- Centro de Confiança visível.
- Zero emojis genéricos. Use Lucide via CDN ou SVG inline.
- Não saia do roteiro: siga os documentos em docs/01-business/ e docs/02-architecture/.
```

## Criar Monorepo Next.js + Supabase

```text
Crie o monorepo do MyDocSecure com Next.js + Supabase.

Estrutura:
- apps/web: aplicação Next.js 15 com App Router
- packages/database: Prisma + Supabase (PostgreSQL)
- packages/auth: helpers de autenticação
- packages/ui: componentes compartilhados com shadcn/ui
- packages/i18n: traduções PT/ES/EN
- packages/config: tsconfig, eslint, tailwind compartilhados

Requisitos:
- Build standalone configurado para evitar tela em branco.
- RLS (Row Level Security) ativado em todas as tabelas tenant-specific.
- Autenticação em dois níveis: profissionais (email/senha) e clientes (magic link).
- Portal do cliente em /portal/[token].
- Dashboard da empresa em /dashboard.
- Todas as páginas como rotas separadas (não SPA de arquivo único).
- Mobile-first + desktop otimizado.
- Lucide React para ícones. Nenhum emoji genérico.
- Siga docs/00-foundation/, docs/01-business/ e docs/02-architecture/.
- Não invente funcionalidades fora do escopo documentado.
```

## Prompt para Prototipagem no Google Stitch

```text
# MyDocSecure — UI/UX Prototype Brief

## Project Overview

Design a high-fidelity prototype for MyDocSecure, a modern multi-tenant SaaS platform that helps businesses securely request, receive, organize and review documents from their clients.

This is not a document management system.
It is a client document workflow platform.

The product philosophy is based on:
- Zero Friction
- Trust Without Effort
- Security by Design
- Simplicity Above Features
- Calm Enterprise Experience

## Design Philosophy — Calm Enterprise

- clean layouts
- generous whitespace
- soft shadows
- rounded corners (12–16px)
- elegant typography
- minimal visual noise
- clear information hierarchy

Avoid dashboards overloaded with cards, unnecessary charts, flashy gradients, enterprise complexity, dark heavy interfaces, excessive icons and technical terminology.

## Brand Personality

Professional, Premium, Modern, Human, Reliable, Secure, Approachable, Calm.

## Color Palette

- Primary: Deep Blue
- Secondary: Slate Gray
- Accent: Emerald Green
- Background: Very Light Gray
- Cards: White
- Warning: Soft Amber
- Error: Muted Red
- Success: Soft Green

Colors should be subtle, never saturated.

## Main Navigation (Admin)

Dashboard, Cases, Customers, Templates, Team, Documents, Audit, Settings.

## Dashboard

The dashboard is a work center, not an analytics center.
Show: cases waiting for review, pending customer uploads, recently completed cases, quick actions, recent activity.

## Case Creation Flow

3-step wizard, each step on its own page:
1. Select Template
2. Select Customer
3. Configure Case

## Customer Portal

The customer receives a secure link. No login. No account creation. No passwords.
Show: company branding, requested documents, progress, simple upload buttons, large touch targets, trust indicators, completion message.

## Responsive First

Mobile First. Must work perfectly on mobile, tablet, laptop and desktop.

## Final Goal

Design a cohesive, elegant, modern and premium SaaS interface that could compete visually with today's best software products while remaining extremely simple.
```

## Dicas

- Prompts específicos geram melhores resultados.
- Inclua contexto de arquivos e regras relevantes.
- Solicite verificação e testes quando aplicável.
