# Solicitações de Documentos — MyDocSecure

## Conceito

Uma solicitação de documento é um pedido formal feito por uma empresa a um cliente, organizado dentro de um **caso**.

## Caso (Case)

Um caso agrupa documentos solicitados para um cliente sobre um tema específico.

Exemplos:

- "Abertura de Processo Trabalhista — Maria Silva"
- "Declaração Anual de Impostos — João Pereira"

## Tipos de Solicitação

- **Upload de documento** — cliente deve subir arquivo.
- **Assinatura** — cliente deve assinar digitalmente.
- **Atualização de dados** — cliente deve preencher informações.
- **Revisão** — cliente deve revisar e aprovar documento enviado.

## Criação de Caso — Wizard de 3 Passos

```
Passo 1 — Selecionar Template
    ↓
Passo 2 — Selecionar Cliente
    ↓
Passo 3 — Configurar Caso
    ↓
Criar Caso
```

Cada passo ocupa sua própria página. Sem modais. O objetivo é **progresso em vez de navegação**.

### Passo 1 — Selecionar Template

- Mostrar templates da empresa com nome e quantidade de documentos.
- Opção de criar caso sem template.

### Passo 2 — Selecionar Cliente

- Buscar cliente existente ou criar novo com nome e e-mail.
- Validar e-mail antes de prosseguir.

### Passo 3 — Configurar Caso

- Nome do caso (pré-preenchido com template).
- Prazo opcional.
- Documentos solicitados (editar lista do template).
- Mensagem personalizada para o cliente.

## Princípio dos 15 Segundos

O cliente deve entender o que precisa fazer em menos de 15 segundos ao abrir o portal. Não "onde clicar", mas **o que fazer**.

## Princípio dos 3 Minutos

O cliente deve conseguir enviar um documento em menos de 3 minutos após receber o link.

## Templates

Templates definem listas pré-configuradas de documentos a solicitar.

Exemplos:

- Template "Processo Trabalhista": CTPS, contracheque, TRCT, identidade.
- Template "Abertura de Empresa": contrato social, CNPJ, identidade dos sócios.

## Notificações ao Cliente

Quando um caso é criado, o cliente recebe:

- E-mail com link seguro.
- (Opcional) SMS com lembrete.
- Lista clara do que precisa enviar.

## Ciclo de Vida da Solicitação

```
Solicitada → Enviada → Em Revisão → Aprovada
                    ↓
                Rejeitada → Reenviada
```

## Regras

- Toda solicitação pertence a uma empresa e a um caso.
- Clientes só veem solicitações dos seus próprios casos.
- Mudanças de estado geram notificações.
- Prazos podem ser configurados por caso ou template.

## Feedback Humanizado

Mensagens para o cliente devem ser claras e empáticas:

- ❌ "Documento rejeitado"
- ✅ "Precisamos de uma nova fotografía. Motivo: la imagen está cortada."

- ❌ "Upload incompleto"
- ✅ "Todavía faltan 2 documentos para completar tu trámite."
