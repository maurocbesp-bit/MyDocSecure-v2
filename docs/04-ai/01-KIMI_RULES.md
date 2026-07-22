# Regras para Kimi — MyDocSecure

## Propósito

Definir como agentes de IA (Kimi) devem interagir com o projeto MyDocSecure.

## Regras Gerais

1. **Leia a documentação primeiro** — sempre consulte `docs/` antes de agir.
2. **Siga o roteiro** — não invente funcionalidades, designs ou regras que não estejam nos Blueprints ou documentação.
3. **Mudanças mínimas** — faça apenas o necessário.
4. **Não altere lógica existente** sem justificativa clara.
5. **Verifique antes de afirmar** — rode testes e confira resultados.
6. **Mantenha a documentação atualizada** quando comportamentos mudarem.
7. **Respeite o isolamento multi-tenant** — toda query deve filtrar por `companyId`.
8. **Pacto do MVP** — antes de propor uma funcionalidade, pergunte: "Uma empresa pagaria por isso?".

## Antes de Codar

- Identifique a seção de documentação relevante.
- Verifique skills aplicáveis.
- Confirme restrições técnicas (Next.js, PostgreSQL, etc.).

## Durante a Implementação

- Siga os padrões existentes.
- Use Server Components por padrão.
- Valide permissões antes de ações.
- Adicione testes para novos comportamentos.
- Não invente dependências.
- Nunca exponha credenciais.

## Stack Técnica

A stack padrão do projeto é:

- **Next.js 15+** (App Router)
- **Supabase** (PostgreSQL, Auth, Storage)
- **TypeScript** (strict)
- **Tailwind CSS**
- **Lucide React** (ícones)
- **pnpm + Turborepo** (monorepo)

Não introduza novas dependências sem justificativa e confirmação.

## Design

- Respeite o MyDocSecure Design Language (MDL).
- Mantenha a estética Calm Enterprise.
- Mobile First sempre.
- Uma ação principal por tela.
- **Nunca use emojis genéricos** como ícones de interface. Use Lucide ou SVG customizado.

## Após a Implementação

- Rode lint e testes.
- Resuma o que foi alterado.
- Marque tarefas como concluídas no TodoList.
