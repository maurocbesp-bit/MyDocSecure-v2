# Multi-Tenant — MyDocSecure

## Modelo de Isolamento

MyDocSecure utiliza isolamento lógico por empresa (tenant) dentro de um único banco de dados e storage compartilhados.

Cada registro pertencente a uma empresa possui uma coluna/campo `companyId` obrigatório.

## Níveis de Acesso

```
Nível 1 — Super Admin (Você)
    └─ Controle total da plataforma

Nível 2 — Empresa (Tenant)
    └─ Ex: Bufete Pérez, Gestoría López

Nível 3 — Administrador de Empresa
    └─ Dono do escritório

Nível 4 — Funcionários
    └─ Advogados, secretárias, administrativos

Nível 5 — Clientes
    └─ Acesso simples via link seguro
```

## Identificação da Empresa

O tenant pode ser identificado por:

- Subdomínio: `empresa.mydocsecure.com`
- Header: `x-company-id`
- Token de autenticação do usuário

## Estrutura de Dados

Exemplo de organização no banco:

```
companies/
  ├── company_001
  ├── company_002
  └── company_003

users/
  ├── user_001
  │   ├── companyId: company_001
  │   └── role: admin

clients/
  ├── client_001
  │   └── companyId: company_001

files/
  ├── file_001
  │   ├── companyId: company_001
  │   └── clientId: client_001
```

Toda consulta filtra por `companyId`.

## Restrições

- Um usuário pertence a exatamente uma empresa.
- Clientes podem pertencer a uma ou mais empresas (se compartilharem e-mail), mas os dados são isolados por empresa.
- Não é permitido transferir dados entre empresas.
- Configurações globais podem ser sobrescritas por empresa.

## Onboarding de Empresa

1. Cadastro da empresa (nome, logo, plano).
2. Criação do administrador inicial.
3. Aplicação de configurações padrão.
4. Envio de credenciais e link de acesso.

## Offboarding

- Soft-delete da empresa.
- Bloqueio de novos logins.
- Política de retenção para dados históricos.
