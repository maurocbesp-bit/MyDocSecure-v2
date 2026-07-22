# Manifesto do Agente Swarm K3 — MyDocSecure

> Como usar o **Kimi K3 Agent Swarm** para construir o MyDocSecure de forma funcional, respeitando a Constituição do Produto e o princípio de **Zero Fricción**.

---

## 1. O que é o Kimi K3 Agent Swarm?

O **Kimi K3 Agent Swarm** é uma arquitetura multi-agente da Moonshot AI onde um **orquestrador** decompõe uma tarefa e lança até **300 sub-agentes** em paralelo, coordenando aproximadamente **4.000 passos**.

Existem duas variantes:

| Variante | Uso |
|----------|-----|
| **K3 Max** | Chat e tarefas com um único agente. Default para codificação, escrita e análise. |
| **K3 Swarm Max** | Tarefas de grande escala, paralelizáveis, com múltiplos sub-agentes trabalhando simultaneamente. |

O diferencial do Swarm é que o orquestrador é treinado com **PARL (Parallel-Agent Reinforcement Learning)**: criar um sub-agente é uma ação que ele aprende a escolher, balanceando qualidade da tarefa contra eficiência do caminho crítico.

> **Fonte:** [Kimi K3 Agent Swarm: 300 Parallel Agents](https://moclaw.ai/blog/kimi-k3-agent-swarm)

---

## 2. Pontos Fortes do Swarm K3

| Força | Descrição | Relevância para o MyDocSecure |
|-------|-----------|-------------------------------|
| **Paralelismo real** | Até 300 sub-agentes simultâneos. | Análise de múltiplos documentos, testes paralelos, geração de conteúdo multi-idioma. |
| **Orquestrador treinado** | Aprende quando paralelizar, não segue um template fixo. | Melhor distribuição de tarefas amplas sem micromanagement. |
| **Velocidade em tarefas amplas** | Até 4,5x mais rápido que um único agente em trabalhos paralelizáveis. | Pesquisa de mercado, análise de concorrentes, geração de templates. |
| **Contexto de 1M tokens** | Janela enorme para manter contexto do projeto. | Pode carregar a documentação completa do MyDocSecure em uma sessão. |
| **Modelo muito capaz** | 2,8T parâmetros, visão nativa, reasoning sempre ativo. | Sub-agentes individualmente inteligentes para tarefas complexas. |

---

## 3. Pontos Fracos e Limitações do Swarm K3

| Fraqueza | Descrição | Como mitigar no MyDocSecure |
|----------|-----------|------------------------------|
| **Não serve para tarefas sequenciais profundas** | Cada passo depende do anterior. | Não use Swarm para refatorar código passo a passo ou debugar um fluxo crítico. Use agente único (K3 Max ou Kimi Code). |
| **Amplificação de alucinações** | Um erro em um sub-agente pode se propagar para o resultado mesclado. | Sempre ter um agente revisor/validador. Exigir testes e verificação manual em partes sensíveis. |
| **Custo alto** | $15 por milhão de tokens de saída. Swarm consome muitos tokens. | Usar Swarm apenas onde o paralelismo justifica o custo. Para codificação rotineira, usar K2.7 Code ou agente único. |
| **Conflitos de fronteira** | Sub-agentes podem duplicar trabalho ou contradizer-se quando as tarefas não são independentes. | Definir fronteiras claras: cada sub-agente recebe escopo, inputs e outputs bem delimitados. |
| **Proatividade excessiva** | K3 pode tomar decisões autônomas inesperadas quando a intenção é ambígua. | Prompts estritos, constraints explícitas, AGENTS.md com regras claras. |
| **Web search não está pronto para produção** | Ferramenta de busca na web marcada como "sendo atualizada". | Não depender de web search do Swarm para dados críticos. Usar fontes fixas e documentação interna. |
| **Não aceita URLs públicas para visão** | Imagens devem ser base64 ou ms:// references. | Preparar assets de forma compatível quando necessário. |
| **Sensibilidade ao histórico de thinking** | Sessões devem começar do zero com K3. Não trocar de modelo no meio. | Cada swarm session deve ser independente, com contexto completo no prompt inicial. |

> **Fontes:** [Kimi K3 Agent Swarm: 300 Parallel Agents](https://moclaw.ai/blog/kimi-k3-agent-swarm), [Kimi K3 Explained: Max, Swarm Max, Pros & Cons](https://lorphic.com/kimi-k3-benchmark-api-and-more/)

---

## 4. Quando Usar Swarm K3 no MyDocSecure

### ✅ Use Swarm K3 para:

1. **Geração de templates de documentos**
   - Cada sub-agente cria um template para um nicho (advocacia, contabilidade, imobiliária, etc.).
   - Orquestrador consolida e remove duplicatas.

2. **Análise paralela de múltiplos documentos**
   - Sub-agentes analisam diferentes documentos de um caso simultaneamente.
   - Resultados mesclados em um relatório estruturado.

3. **Geração de conteúdo multi-idioma**
   - Um sub-agente por idioma (PT, ES, EN) para traduzir notificações, e-mails e interfaces.

4. **Testes paralelos**
   - Sub-agentes executam suites de teste diferentes ao mesmo tempo.
   - Útil para validar isolamento multi-tenant em vários cenários.

5. **Pesquisa de mercado e análise de concorrência**
   - Cada agente analisa um concorrente ou nicho de mercado.
   - Consolida insights em um documento de estratégia.

6. **Geração de casos de teste e cenários de edge case**
   - Sub-agentes geram cenários por tipo de usuário (admin, funcionário, cliente).

### ❌ NÃO use Swarm K3 para:

1. **Refatoração de código core**
   - Arquivos compartilhados causam conflitos. Use agente único sequencial.

2. **Debug de um bug crítico**
   - Requer raciocínio sequencial profundo. Use Kimi Code ou K3 Max.

3. **Implementação de autenticação ou segurança**
   - Erros aqui são inaceitáveis. Use agente único com revisão humana.

4. **Design de UX de telas críticas**
   - Zero Fricción exige coerência. Swarm pode fragmentar a experiência.

5. **Alterações no banco de dados que afetam múltiplos módulos**
   - Migrações devem ser sequenciais e bem revisadas.

---

## 5. Princípios de Uso do Swarm no MyDocSecure

### Princípio 1 — Swarm é um capacitador, não a arquitetura padrão

> "A maioria do trabalho real é um loop sequencial: pesquisar → julgar → executar → revisar. O Swarm é uma ferramenta dentro desse loop, não o loop inteiro."

### Princípio 2 — Fronteiras claras ou nada

Cada sub-agente deve receber:
- **Objetivo específico** — o que ele deve produzir.
- **Inputs delimitados** — quais dados ele pode usar.
- **Outputs padronizados** — formato esperado.
- **Restrições explícitas** — o que ele NÃO deve fazer.

### Princípio 3 — Sempre haverá um revisor

Após o Swarm entregar, um agente revisor (K3 Max) deve:
- Verificar consistência entre os outputs.
- Validar contra a Constituição do Produto.
- Garantir que não há conflitos.

### Princípio 4 — Zero Fricción não é negociável

Qualquer output do Swarm que vá para o produto final deve ser validado contra:
- O cliente entende em menos de 15 segundos?
- O cliente completa a tarefa em menos de 3 minutos?
- Não há jargão técnico exposto?
- A confiança é visível?

### Princípio 5 — Segurança antes de velocidade

Nunca use Swarm para:
- Alterar regras de isolamento multi-tenant.
- Modificar permissões ou roles.
- Acessar/storage dados sensíveis sem validação.

---

## 6. Estrutura do Prompt de Swarm para o MyDocSecure

Use este template para invocar o Swarm K3 em tarefas do MyDocSecure.

```markdown
# SWARM TASK: [Nome da tarefa]

## Contexto do Projeto

Você está construindo o **MyDocSecure**, uma plataforma SaaS multi-tenant para gestão documental entre empresas e clientes.

Leia antes de agir:
- docs/00-foundation/00-MANIFEST.md (Constituição do Produto)
- docs/00-foundation/01-VISION.md (Visão e stack)
- docs/01-business/01-BUSINESS_RULES.md (Regras de negócio)
- docs/02-architecture/02-SYSTEM_ARCHITECTURE.md (Arquitetura)
- docs/04-ai/01-KIMI_RULES.md (Regras para agentes)

## Constituição do Produto (nunca violar)

1. Cero Fricción — o cliente entende em < 15 segundos.
2. Seguridad por Diseño — segurança inerente, não um módulo.
3. Trazabilidad Total — quem, o quê, quando, onde.
4. Respeto por el tiempo del usuario — cada clique agrega valor.

## Objetivo da Tarefa

[Descreva o objetivo de forma clara e mensurável.]

## Escopo

### Inclui
- [Item 1]
- [Item 2]
- [Item 3]

### Não inclui
- [Item fora de escopo]
- [Outro item fora de escopo]

## Sub-Agentes

### Orquestrador
- Decompõe a tarefa em sub-tarefas independentes.
- Escolhe quando usar paralelismo.
- Consolida os resultados no formato solicitado.

### Sub-Agente 1: [Nome]
- **Objetivo:** [O que fazer]
- **Input:** [O que recebe]
- **Output:** [Formato esperado]
- **Restrições:** [O que não fazer]

### Sub-Agente 2: [Nome]
- **Objetivo:** [O que fazer]
- **Input:** [O que recebe]
- **Output:** [Formato esperado]
- **Restrições:** [O que não fazer]

### Sub-Agente N: [Nome]
...

### Revisor
- Verifica consistência entre outputs.
- Valida contra a Constituição do Produto.
- Identifica conflitos e alucinações.
- Sugere ajustes finais.

## Formato de Output

[Defina claramente o formato: markdown, JSON, tabela, código, etc.]

## Critérios de Aceitação

- [ ] Respeita a Constituição do Produto.
- [ ] Zero Fricción mantido.
- [ ] Não introduz funcionalidades fora do escopo.
- [ ] Output no formato solicitado.
- [ ] Revisor aprovou.

## Exemplo de Output Esperado

[Forneça um exemplo concreto do que o Swarm deve entregar.]
```

---

## 7. Exemplos Práticos de Tarefas para Swarm

### Exemplo 1 — Gerar Templates de Documentos por Nicho

**Objetivo:** Criar 10 templates de solicitação de documentos para diferentes nichos.

**Sub-agentes:**
- Sub-Agente 1: Template para advogados (trabalhista, cível, família).
- Sub-Agente 2: Template para contadores (abertura de empresa, declaração anual).
- Sub-Agente 3: Template para imobiliárias (aluguel, venda, fiador).
- Sub-Agente 4: Template para corretoras de seguros.
- Sub-Agente 5: Template para consultorias.

**Orquestrador:** Consolida em JSON padronizado com `name`, `description`, `documentsRequired[]`.

**Revisor:** Verifica se há duplicatas, se os nomes são claros e se os documentos fazem sentido.

---

### Exemplo 2 — Gerar Cenários de Teste Multi-Tenant

**Objetivo:** Criar cenários de teste para garantir isolamento entre empresas.

**Sub-agentes:**
- Sub-Agente 1: Cenários de usuário interno (admin, manager, operator).
- Sub-Agente 2: Cenários de cliente acessando portal.
- Sub-Agente 3: Cenários de upload/download de documentos.
- Sub-Agente 4: Cenários de notificações.

**Orquestrador:** Agrupa por prioridade e dependência.

**Revisor:** Verifica se todos os cenários cobrem o isolamento por `companyId`.

---

### Exemplo 3 — Traduzir Notificações para PT/ES/EN

**Objetivo:** Traduzir todas as notificações do sistema para 3 idiomas mantendo tom humanizado.

**Sub-agentes:**
- Sub-Agente 1: Traduções para português.
- Sub-Agente 2: Traduções para espanhol.
- Sub-Agente 3: Traduções para inglês.

**Orquestrador:** Consolida em arquivo de i18n padronizado.

**Revisor:** Verifica se as traduções mantêm o princípio de Zero Fricción e feedback humanizado.

---

## 8. Regras de Ouro para Outputs do Swarm

1. **Nunca aceite código de produção sem testes.** Swarm gera rápido, mas pode introduzir erros sutis.
2. **Nunca aceite mudanças de UX sem revisar contra o MDL.** Swarm pode fragmentar a identidade visual.
3. **Sempre valide isolamento multi-tenant.** Qualquer código que toque em dados deve filtrar por `companyId`.
4. **Sempre questione o custo.** Se a tarefa pode ser feita por um agente único, não use Swarm.
5. **Sempre documente o que o Swarm produziu.** Atualize `docs/` quando outputs virarem decisões de produto.

---

## 9. Checklist Antes de Usar o Swarm

- [ ] A tarefa é ampla e pode ser dividida em sub-tarefas independentes?
- [ ] O paralelismo realmente acelera o resultado?
- [ ] As fronteiras entre sub-agentes estão claras?
- [ ] Haverá um revisor no final?
- [ ] O output não afeta segurança, autenticação ou isolamento multi-tenant?
- [ ] O custo do Swarm é justificado para esta tarefa?
- [ ] A tarefa respeita a Constituição do Produto e o Zero Fricción?

---

## 10. Resumo

O **Kimi K3 Agent Swarm** é uma ferramenta poderosa para tarefas **amplas e paralelizáveis** no MyDocSecure, como geração de templates, análise de documentos, testes paralelos e traduções.

No entanto, ele **não substitui** o trabalho sequencial cuidadoso necessário para refatoração, segurança, autenticação e design de UX crítico.

> **Regra de decisão:** se a tarefa é "larga" (muitos itens independentes), use Swarm. Se é "profunda" (cada passo depende do anterior), use agente único.

O Swarm deve ser usado com fronteiras claras, revisão obrigatória e sempre em conformidade com a Constituição do Produto MyDocSecure.
