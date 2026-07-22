# Backend — MyDocSecure

## Tecnologia

Na fase inicial, o backend será implementado com:

- **Next.js API Routes**
- **Server Actions** (App Router)
- **ORM Prisma ou Drizzle**
- **PostgreSQL**

Em fases posteriores, pode ser extraído para um serviço separado.

## Estrutura de Pastas

```
apps/web/src/
├── app/
│   ├── api/                 # API routes
│   └── actions/             # Server Actions
├── server/
│   ├── modules/
│   │   ├── companies/
│   │   ├── users/
│   │   ├── clients/
│   │   ├── cases/
│   │   ├── documents/
│   │   ├── templates/
│   │   ├── messages/
│   │   └── audit/
│   ├── shared/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── storage/
│   │   └── email/
│   └── middleware/
│       └── tenant.ts        # Identifica companyId da requisição
```

## Padrões

- **Controllers/API Routes** — recebem requests e validam entrada.
- **Services** — contêm lógica de aplicação e regras de negócio.
- **Repositories** — abstraem persistência.
- **DTOs/Schemas** — validam entrada e saída com Zod.

## Middleware de Tenant

Toda requisição autenticada deve:

1. Validar token/sessão.
2. Identificar `companyId`.
3. Rejeitar se usuário não pertencer à empresa.
4. Injeta `companyId` no contexto.

## Exemplo de Service

```typescript
async function listDocuments(companyId: string, caseId: string) {
  return db.documents.findMany({
    where: { companyId, caseId, deletedAt: null },
    orderBy: { createdAt: 'desc' },
  });
}
```

## Tratamento de Erros

- Erros conhecidos retornam códigos HTTP adequados.
- Erros inesperados são logados sem expor detalhes internos.
- Todas as respostas seguem formato padronizado.
