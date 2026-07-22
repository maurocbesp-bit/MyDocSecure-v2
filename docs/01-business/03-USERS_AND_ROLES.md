# Usuários e Papéis — MyDocSecure

## Tipos de Usuário

### 1. Super Admin

- Controle total da plataforma.
- Gerencia empresas, planos e faturamento.
- Acesso a estatísticas globais.

### 2. Administrador de Empresa

- Dono ou responsável pelo escritório.
- Cria clientes, funcionários, templates e casos.
- Configura plano e limites da empresa.
- Não vê dados de outras empresas.

### 3. Funcionário / Colaborador

- Usuários internos com permissões configuráveis.
- Exemplos: advogado, secretária, administrativo.

### 4. Cliente

- Pessoa externa que recebe solicitações.
- Acesso via link seguro, sem senha.
- Pode subir, baixar e visualizar documentos autorizados.

## Papéis Padrão

| Papel | Descrição |
|-------|-----------|
| `super_admin` | Controle da plataforma |
| `company_admin` | Controle total dentro da empresa |
| `manager` | Gerencia clientes e casos |
| `operator` | Processa solicitações e documentos |
| `viewer` | Apenas leitura |
| `client` | Acesso ao portal do cliente |

## Permissões Granulares

- `companies:manage`
- `users:manage`
- `clients:manage`
- `cases:create`, `cases:read`, `cases:update`, `cases:delete`
- `documents:upload`, `documents:download`, `documents:delete`
- `templates:manage`
- `audit:read`
- `settings:manage`

## Atribuição

- Um usuário interno pode ter um ou mais papéis.
- Papéis são avaliados de forma cumulativa.
- Clientes não têm papéis internos; suas ações são limitadas ao portal.

## Estados de Usuário

- **Pendente** — convite enviado, ainda não aceito.
- **Ativo** — pode acessar normalmente.
- **Inativo** — acesso suspenso, dados preservados.
