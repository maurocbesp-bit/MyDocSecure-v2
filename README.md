# MyDocSecure v2

> **"O melhor software é aquele do qual o usuário nem se lembra."**

Plataforma SaaS multi-tenant para gestão documental entre empresas e seus clientes.

---

## O problema

Empresas perdem horas solicitando documentos por e-mail, WhatsApp e telefone. Clientes ficam confusos sobre o que enviar, como enviar e se está seguro. O resultado: processos lentos, documentos perdidos e frustração dos dois lados.

## A solução

Um portal onde o cliente recebe um link seguro, vê exatamente o que falta e envia em menos de 3 minutos — **sem criar conta, sem senha, sem fricção**.

---

## Para quem é

| Público | Descrição |
|---------|-----------|
| 🏢 **Empresas (Tenants)** | Escritórios de advocacia, assessorias fiscais, administradores de condomínios, consultorias |
| 👔 **Profissionais** | Quem cria solicitações, aprova documentos e acompanha processos |
| 👤 **Clientes finais** | Pessoas comuns, incluindo idosos e pessoas com pouca experiência tecnológica |

---

## Pilares do produto

1. **Cero Fricción** — Se precisa de explicação, não entra. O cliente entende o que fazer em menos de 15 segundos.
2. **Seguridad por Diseño** — A confiança nunca é negociável. Não existe uma tela chamada "Segurança". Toda tela é segura.
3. **Trazabilidad Total** — Quem, o quê, quando, onde. Auditoria imutável.
4. **Respeto por el tiempo del usuario** — Cada clique deve agregar valor.

---

## Documentação

Toda a documentação do projeto está organizada em [`docs/`](docs/):

| Pasta | Conteúdo |
|-------|----------|
| [`docs/00-foundation/`](docs/00-foundation/) | Manifesto, visão, glossário, OPBOS |
| [`docs/01-business/`](docs/01-business/) | Regras de negócio, multi-tenant, usuários, documentos, solicitações, workflows, notificações |
| [`docs/02-architecture/`](docs/02-architecture/) | Monorepo, arquitetura, banco de dados, backend, frontend, autenticação, storage |
| [`docs/03-development/`](docs/03-development/) | Regras de código, Git, testes, contribuição |
| [`docs/04-ai/`](docs/04-ai/) | Diretrizes para agentes de IA e prompts reutilizáveis |

---

## Stack (MVP)

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js 15+ (App Router) |
| Banco / Auth / Storage | Supabase |
| Hospedagem | Vercel |
| Monorepo | pnpm + Turborepo |
| ORM | Prisma ou Drizzle |
| E-mail | Resend / Loops / SMTP |

---

## Status

🚧 **Blueprint 6 — Arquitetura do Sistema** em andamento.

---

## Licença

[Definir]
