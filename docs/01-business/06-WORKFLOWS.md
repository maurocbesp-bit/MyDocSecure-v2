# Workflows — MyDocSecure

## Conceito

Workflows definem o fluxo de estados e ações permitidas para casos e documentos.

## Workflow Padrão de Caso

```
Rascunho → Ativo → Em Andamento → Concluído
              ↓
          Cancelado
```

## Workflow Padrão de Documento

```
Solicitado → Enviado → Em Revisão → Aprovado
                    ↓
                Rejeitado → Reenviado
```

## Configuração por Empresa

Administradores podem customizar:

- Estados adicionais.
- Transições permitidas.
- Responsáveis por estado.
- Gatilhos automáticos (SLA, lembretes).

## Regras

- Sempre deve existir um workflow padrão.
- Estados finais não permitem novas transições.
- Transições inválidas devem ser rejeitadas pela API.
- Workflows customizados não podem quebrar regras globais.

## Ações e Notificações

Cada transição pode disparar notificações para:

- Cliente
- Administrador
- Responsável pelo caso
- Funcionários com permissão

## Wizard de Criação

O workflow de criação de caso segue 3 passos:

1. Selecionar template
2. Selecionar cliente
3. Configurar caso

Cada passo é uma página dedicada, reforçando o princípio de progresso em vez de navegação.
