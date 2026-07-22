# Fluxo de Trabalho Git — MyDocSecure

## Branches

| Branch | Propósito |
|--------|-----------|
| `main` | Produção, sempre estável |
| `develop` | Integração contínua (opcional) |
| `feature/*` | Novas funcionalidades |
| `fix/*` | Correções de bugs |
| `docs/*` | Alterações na documentação |
| `hotfix/*` | Correções urgentes em produção |

## Commits Semânticos

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` documentação
- `style:` formatação
- `refactor:` refatoração
- `test:` testes
- `chore:` manutenção

Exemplo:

```bash
git commit -m "feat: add case creation wizard"
```

## Pull Requests

- Descreva o que e por quê.
- Inclua evidências de testes.
- Resolva conversas antes de mergear.
- Squash merge opcional.

## Versionamento

Semantic Versioning (SemVer): `MAJOR.MINOR.PATCH`.

## Regras Específicas

- Sempre atualizar a documentação em `docs/` quando regras de negócio ou arquitetura mudarem.
- Commits frequentes e pequenos.
- Não commitar código quebrado na `main`.
