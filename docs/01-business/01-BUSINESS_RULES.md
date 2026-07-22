# Regras de Negócio — MyDocSecure

## Filosofia de Negócio — Constituição do Produto

1. **Cero Fricción** — se precisa de explicação, não entra. O cliente deve entender o que fazer em menos de 15 segundos.
2. **Seguridad por Diseño** — a segurança não é um módulo, é uma característica inerente de todo o sistema.
3. **Trazabilidad Total** — toda ação importante responde: Quem, O quê, Quando, Onde. Quando aplicável: Por quê.
4. **Respeto por el tiempo del usuario** — cada clique, tela ou notificação deve justificar sua existência.
5. **Simplicidade Acima de Funcionalidades** — cada recurso novo deve reduzir trabalho ou aumentar receita.
6. **Segurança por Padrão** — dados sensíveis seguem isolamento, auditoria e retenção.

## Pacto do MVP

Antes de construir qualquer funcionalidade, pergunte:

> "Uma empresa estaria disposta a pagar por isto?"

Se a resposta for não, a ideia vai para a lista de versões futuras.

## Princípio da Disciplina

Cada nova funcionalidade deve justificar sua existência com **dados de clientes**, não com entusiasmo do time.

## Regras Globais

1. **Isolamento de Empresa** — dados de uma empresa (tenant) nunca podem ser acessados por outra.
2. **Toda Ação Auditada** — upload, download, exclusão, login e mudança de estado são registrados.
3. **Configurações Seguras por Padrão** — novas empresas recebem permissões restritivas e plano básico.
4. **Clientes Sem Senha** — o portal do cliente usa link seguro, sem necessidade de cadastro com senha.
5. **Foco em Fluxo** — o produto não é armazenamento; é orquestração de solicitações e revisões.
6. **Criptografia Transparente** — todos os documentos são cifrados automaticamente. O usuário não faz nada.
7. **Eliminação Lógica por Padrão** — documentos nunca são apagados fisicamente pela aplicação. Arquivados sim.
8. **Versionamento Sem Sobrescrita** — cada novo upload cria uma nova versão. O histórico é preservado.
9. **Feedback Humanizado** — em vez de "documento rejeitado", diz "Precisamos de uma nova fotografia. Motivo: a imagem está cortada."

## Regras Globais

1. **Isolamento de Empresa** — dados de uma empresa (tenant) nunca podem ser acessados por outra.
2. **Toda Ação Auditada** — upload, download, exclusão, login e mudança de estado são registrados.
3. **Configurações Seguras por Padrão** — novas empresas recebem permissões restritivas e plano básico.
4. **Clientes Sem Senha** — o portal do cliente usa link seguro, sem necessidade de cadastro com senha.
5. **Foco em Fluxo** — o produto não é armazenamento; é orquestração de solicitações e revisões.

## Regras de Validação

- Cada registro ligado a uma empresa deve conter `companyId`.
- E-mails devem ser únicos dentro do escopo da plataforma (para autenticação) ou da empresa (para clientes).
- Datas armazenadas em UTC e exibidas no fuso da empresa/usuário.
- Tamanho máximo de arquivo e tipos permitidos definidos por plano/empresa.

## Regras de Acesso

- Super Admin acessa estatísticas e gestão de todas as empresas.
- Administrador de Empresa acessa apenas sua empresa.
- Funcionários acessam apenas o que suas permissões permitem.
- Clientes acessam apenas seus próprios casos e documentos.

## Centro de Confiança

A área da empresa deve conter uma seção chamada **Centro de Confiança** que explica, em linguagem simples:

- Como os documentos são protegidos (criptografia AES-256).
- Frequência de backups.
- Status dos serviços.
- Conformidade com LGPD/GDPR.
- Acessos recentes à plataforma.
- Último backup realizado.

O objetivo não é explicar tecnologia, mas **transmitir confiança**.

## Extensibilidade

Regras podem ser ajustadas por empresa desde que não quebrem regras globais de segurança.
