# Monorepo — MyDocSecure

## Estrutura

```
/
├── apps/
│   ├── web/                 # Aplicação Next.js (admin + portal do cliente)
│   └── api/                 # API backend (opcional, pode ser API routes do Next.js)
├── packages/
│   ├── shared/              # Tipos, schemas, utilitários
│   ├── ui/                  # Componentes de UI compartilhados
│   └── config/              # Configurações comuns (eslint, tsconfig)
├── docs/                    # Documentação do projeto
└── tooling/                 # Scripts e automações
```

## Decisão Inicial

Na fase MVP, toda a aplicação pode residir em `apps/web` usando:

- Next.js App Router
- Server Components por padrão
- Server Actions para mutações
- Banco de dados PostgreSQL via ORM
- Storage compatível com S3

A separação em `apps/api` pode ser feita posteriormente quando necessário.

## Gerenciamento

- **Package manager:** pnpm
- **Task runner:** Turborepo
- **TypeScript:** strict mode

## Regras

- Pacotes internos devem ter dependências explícitas.
- Evitar ciclos de dependência.
- `shared` não deve depender de `apps`.
- Documentar alterações que afetem múltiplos apps.

## CI/CD

Cada app/package é construído e testado independentemente quando suas dependências mudam.

## Deploy

- Vercel para `apps/web`
- Banco PostgreSQL gerenciado (Neon, Supabase, etc.)
- Storage S3/R2/Vercel Blob
