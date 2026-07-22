# Notificações — MyDocSecure

## Conceito

Notificações informam usuários e clientes sobre eventos relevantes, reduzindo a necessidade de acompanhamento manual.

## Canais

- **E-mail** — principal canal para clientes e usuários internos.
- **In-app** — badges e lista de notificações dentro da aplicação.
- **SMS** — opcional, para lembretes urgentes.
- **Push** — futuro, para aplicativo mobile.

## Eventos que Disparam Notificações

### Para Clientes
- Novo caso criado.
- Documento aprovado ou rejeitado.
- Lembrete de documento pendente.
- Mensagem nova no centro de mensagens.

### Para Usuários Internos
- Cliente subiu documento.
- Caso próximo do prazo.
- Cliente respondeu mensagem.
- Assinatura solicitada concluída.

## Preferências

- Empresa configura canais padrão.
- Usuários internos podem ajustar notificações pessoais.
- Clientes recebem notificações por e-mail por padrão.

## Regras

- Notificações nunca expõem dados de outras empresas.
- Mensagens devem ser claras e conter link direto para a ação.
- Falhas de envio devem ser registradas para retry.
- E-mails devem usar branding da empresa (logo, cores).

## Tom das Notificações

As notificações devem ser humanas, claras e com ação direta:

- ❌ "Seu documento foi rejeitado."
- ✅ "Carlos, precisamos de uma nova foto do seu DNI. A imagem chegou cortada. [Subir de novo]"

## Centro de Mensagens

Canal estilo "WhatsApp simplificado" entre empresa e cliente, dentro do caso.

- Mensagens vinculadas a um caso.
- Histórico persistente e auditável.
- Suporte a anexos.
- Notificações por e-mail quando houver mensagem nova.
