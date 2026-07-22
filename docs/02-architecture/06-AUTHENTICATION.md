# Autenticação — MyDocSecure

## Estratégia em Dois Níveis

### Nível 1 — Profissionais da Empresa

- E-mail/senha com hash seguro.
- MFA (autenticação de dois fatores) opcional, recomendado para administradores.
- Sessões com JWT ou cookies seguros.

### Nível 2 — Clientes Finais

- Acesso via **magic link** (link seguro com token criptográfico), sem senha.
- Segundo fator configurável para processos altamente sensíveis.
- Token com validade e revogação configuráveis.

## Fluxo de Usuário Interno

```
Login → Validar Credenciais → Identificar Company → Criar Sessão → Aplicar Permissões
```

## Portal do Cliente Sem Senha

1. Empresa cria caso e informa e-mail do cliente.
2. Sistema gera token único e seguro.
3. Cliente recebe e-mail com link: `mydocsecure.com/p/TOKEN`.
4. Cliente acessa diretamente o caso, sem cadastro.
5. Token expira após prazo configurado.

## Sessão

- Tokens de curta duração.
- Refresh tokens armazenados de forma segura.
- Logout invalida sessões ativas.

## Autorização

- **RBAC** para usuários internos.
- Papéis: `super_admin`, `company_admin`, `manager`, `operator`, `viewer`.
- Permissões granulares por recurso.
- Todas as queries ao banco filtram por `companyId`.

## Middleware

```
Request → Verificar Auth → Verificar Company → Verificar Permissão → Executar
```

## Segurança

- Senhas nunca armazenadas em texto plano.
- Rate limiting em endpoints de login.
- Proteção contra CSRF.
- Tokens de portal com expiração e uso único opcional.

## Super Admin

- Acesso a todas as empresas.
- Autenticação separada e reforçada.
- Painel de gestão da plataforma.
