# Banco de Dados — MyDocSecure

## Tecnologia

**PostgreSQL** com ORM (Prisma ou Drizzle).

## Modelo de Isolamento

Isolamento lógico por tenant. Cada tabela tenant-specific possui `company_id` obrigatório e índices compostos.

Toda query filtra por `company_id`. O isolamento também é reforçado pela **Row Level Security (RLS)** do PostgreSQL, garantindo que nenhuma query vaze dados de outro tenant mesmo em caso de bug na aplicação.

```sql
CREATE POLICY "tenant_isolation" ON documents
FOR ALL
USING (company_id = current_setting('app.current_tenant')::uuid);
```

Campos de rastreabilidade em registros sensíveis:
- `tenant_id` / `company_id`
- `user_id` / `created_by`
- `case_id`
- `document_id`

## Convenções

- Tabelas no plural, snake_case.
- Chaves primárias UUID.
- Colunas de auditoria: `created_at`, `updated_at`, `created_by`, `updated_by`.
- Soft-delete via `deleted_at`.
- Todo select filtra por `company_id`.

## Entidades Principais

| Tabela | Descrição |
|--------|-----------|
| `companies` | Empresas tenants |
| `users` | Usuários internos (super admin, admin, funcionários) |
| `roles` | Papéis de usuários internos |
| `permissions` | Permissões granulares |
| `clients` | Clientes das empresas |
| `cases` | Casos de solicitação de documentos |
| `templates` | Modelos de casos |
| `template_items` | Documentos solicitados em um template |
| `documents` | Arquivos e metadados |
| `document_versions` | Versionamento de arquivos |
| `messages` | Centro de mensagens |
| `notifications` | Notificações enviadas |
| `audit_logs` | Registro de auditoria |
| `subscriptions` | Planos e pagamentos |

## Exemplo de Filtro

```sql
SELECT * FROM documents
WHERE company_id = 'company_123'
  AND case_id = 'case_7'
  AND deleted_at IS NULL;
```

## Índices

- `(company_id, id)` em todas as tabelas tenant-specific.
- `(company_id, client_id)` em `cases` e `documents`.
- `(company_id, status)` em `cases` e `documents`.
- `(company_id, email)` em `users` e `clients`.

## Auditoria Imutável

A tabela `audit_logs` deve ser **imutável** — nunca editável ou deletável pela aplicação.

Estratégias:
- Chave primária `GENERATED ALWAYS AS IDENTITY`.
- Política RLS que bloqueia UPDATE/DELETE.
- Ou usar extensão `pg_audit` para auditoria no nível do banco.

## Migrations

- Nunca editar migrations já aplicadas.
- Criar migrations para cada alteração estrutural.
- Manter seeds para ambiente de desenvolvimento.

## Alternativa Firestore

Se optar por Firestore no futuro, a estrutura seria:

```
companies/{companyId}
users/{userId}
clients/{clientId}
cases/{caseId}
documents/{documentId}
templates/{templateId}
audit_logs/{logId}
```

Toda query filtra por `companyId`.
