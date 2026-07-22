# Regras de Codificação — MyDocSecure

## Geral

- Código simples e legível.
- Clareza sobre elegância.
- KISS e YAGNI.
- Funções pequenas com responsabilidade única.
- Mudanças mínimas para atingir o objetivo.

## Estilo

- ESLint e Prettier conforme configuração do projeto.
- Formatar antes de commitar.
- Não ignorar warnings de lint sem justificativa.

## Nomenclatura

| Tipo | Convenção |
|------|-----------|
| Variáveis e funções | camelCase |
| Constantes | SCREAMING_SNAKE_CASE |
| Componentes React | PascalCase |
| Arquivos de componentes | PascalCase |
| Arquivos utilitários | camelCase ou kebab-case |
| Tabelas do banco | snake_case, plural |
| Colunas do banco | snake_case |

## TypeScript

- Evitar `any`; usar `unknown` quando necessário.
- Tipos explícitos em APIs públicas.
- `strict` mode ativado.
- Interfaces para entidades de domínio.

## React / Next.js

- Server Components por padrão.
- Client Components apenas quando necessário.
- Server Actions para mutações simples.
- Hooks personalizados para lógica reutilizável no cliente.
- Configurar build `standalone` no `next.config.ts` para evitar tela em branco no deploy.
- Testar `pnpm build` localmente antes de qualquer deploy.

## Monorepo

- Pacotes internos (`@mydocsecure/ui`, `@mydocsecure/database`, etc.) devem ter responsabilidade clara.
- Apps não devem depender de lógica de outro app.
- Usar `turbo.json` para pipelines de build/test/lint.

## Ícones

- Usar **Lucide React** ou ícones em SVG customizado.
- **Nunca usar emojis genéricos** como substituto de ícones de interface.
- Ícones devem ser consistentes em stroke width e tamanho.

## Banco de Dados

- Todo select filtra por `company_id`.
- Usar migrations para alterações estruturais.
- Nunca expor IDs internos sem necessidade.

## Segurança

- Nunca commitar credenciais.
- Validar toda entrada do usuário.
- Verificar permissões antes de executar ações.

## Comentários

- Comente o "porquê", não o "o quê".
- Evite comentários óbvios.
- Documente funções públicas complexas.

## Revisão

Todo código deve passar por revisão antes do merge.
