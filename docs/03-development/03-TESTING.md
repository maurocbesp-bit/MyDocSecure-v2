# Testes — MyDocSecure

## Estratégia

Pirâmide de testes:

1. **Unitários** — lógica de domínio, utilitários, serviços.
2. **Integração** — interação com banco de dados e APIs.
3. **E2E** — fluxos críticos do usuário.

## Ferramentas

- **Unit/Integration:** Vitest ou Jest
- **E2E:** Playwright
- **Mocks:** MSW para APIs

## Regras

- Testes determinísticos.
- Um teste deve falhar por apenas um motivo.
- Nomes descritivos.
- Testes próximos do código que testam.

## O que Testar

### Backend
- Criação de caso com `company_id` correto.
- Isolamento multi-tenant (usuário de empresa A não vê dados da B).
- Upload e download de documentos.
- Transições de workflow.
- Envio de notificações.

### Frontend
- Renderização de listas vazias.
- Wizard de criação de caso.
- Upload no portal do cliente.
- Estados de carregamento e erro.

## Cobertura

- Cobertura mínima conforme política do time.
- Foco em comportamentos críticos.

## CI

Todos os testes devem passar antes do merge.
