# Prompt Master de Cibersegurança — MyDocSecure

> Prompt reutilizável para revisar, auditar e blindar o MyDocSecure contra ameaças cibernéticas, roubo de dados e violações de privacidade, atendendo às principais normas globais de qualidade.

---

## 1. Contexto do Projeto

**MyDocSecure** é uma plataforma SaaS multi-tenant para gestão documental entre empresas e seus clientes. A plataforma lida com:

- Documentos sensíveis de clientes finais (RG, CPF, contratos, documentos fiscais, etc.).
- Dados pessoais identificáveis (PII) de usuários internos e clientes.
- Informações financeiras e contratuais de empresas (tenants).
- Links seguros de acesso sem senha (magic links).
- Comunicações entre empresa e cliente.

Por isso, a segurança não é uma funcionalidade — é **fundamento inegociável**.

---

## 2. Prompt Master

```text
# SECURITY REVIEW — MyDocSecure

## Objetivo

Realizar uma revisão de segurança completa do MyDocSecure para garantir que o aplicativo esteja blindado contra hacking, roubo de dados, vazamento de informações e violações de privacidade.

## Contexto

MyDocSecure é um SaaS multi-tenant de gestão documental. Ele processa documentos sensíveis e dados pessoais de empresas e seus clientes finais. A plataforma é construída com:

- Next.js 15+ (App Router)
- Supabase (PostgreSQL, Auth, Storage)
- Vercel
- TypeScript strict
- Magic links para portal do cliente

## Constituição de Segurança (nunca violar)

1. Segurança por Design — a segurança é inerente, não um módulo opcional.
2. Privacidade por Padrão — coletar apenas o necessário, proteger o máximo possível.
3. Zero Trust — nunca confiar, sempre verificar.
4. Defesa em Profundidade — múltiplas camadas de proteção.
5. Auditoria Total — toda ação sensível registrada e imutável.
6. Resposta Rápida — detectar, conter e notificar em caso de incidente.

## Escopo da Revisão

Revise TODO o código, configuração e arquitetura dos seguintes pontos:

### A. Autenticação e Autorização

- [ ] Senhas armazenadas com hash forte (Argon2id, bcrypt ou similar).
- [ ] Autenticação de dois fatores (MFA) disponível para administradores.
- [ ] Magic links do portal do cliente usam tokens criptográficos fortes e de curta duração.
- [ ] Tokens de sessão expiram e são invalidados no logout.
- [ ] Rate limiting em endpoints de login, recuperação de senha e magic links.
- [ ] Proteção contra ataques de força bruta e credential stuffing.
- [ ] RBAC implementado corretamente para usuários internos.
- [ ] Permissões verificadas no servidor, nunca apenas no cliente.
- [ ] Clientes só acessam seus próprios casos e documentos.
- [ ] Super Admin tem autenticação reforçada e isolada.

### B. Isolamento Multi-Tenant

- [ ] Todas as tabelas tenant-specific possuem `company_id`.
- [ ] Row Level Security (RLS) ativada em todas as tabelas sensíveis.
- [ ] Todas as queries filtram por `company_id`.
- [ ] Nenhuma query construída por concatenação de strings (prepared statements apenas).
- [ ] Testes automatizados verificam isolamento entre tenants.

### C. Proteção de Dados (PII e Documentos)

- [ ] Documentos criptografados em repouso (AES-256).
- [ ] Tráfego criptografado em trânsito (TLS 1.3).
- [ ] Campos sensíveis de PII criptografados no banco quando aplicável.
- [ ] Máscara de dados sensíveis em logs e interfaces.
- [ ] URLs pré-assinadas para download/upload com expiração curta.
- [ ] Versionamento de documentos sem sobrescrita.
- [ ] Política de retenção e eliminação segura de dados.

### D. OWASP Top 10 e Ameaças Comuns

- [ ] Proteção contra SQL Injection / NoSQL Injection.
- [ ] Proteção contra XSS (stored, reflected, DOM-based).
- [ ] Proteção contra CSRF em todas as mutações.
- [ ] Proteção contra Insecure Deserialization.
- [ ] Proteção contra Security Misconfiguration.
- [ ] Proteção contra Vulnerable and Outdated Components.
- [ ] Proteção contra Identification and Authentication Failures.
- [ ] Proteção contra Software and Data Integrity Failures.
- [ ] Proteção contra Security Logging and Monitoring Failures.
- [ ] Proteção contra Server-Side Request Forgery (SSRF).

### E. Upload e Download de Arquivos

- [ ] Validação rigorosa de tipo MIME e extensão.
- [ ] Limite de tamanho de arquivo configurável e aplicado no servidor.
- [ ] Scanner anti-malware em arquivos sensíveis (quando aplicável).
- [ ] Armazenamento em buckets privados, nunca públicos.
- [ ] Nome do arquivo sanitizado antes de salvar.
- [ ] Prevenção contra upload de arquivos executáveis ou scripts.
- [ ] Download apenas de documentos permitidos ao usuário autenticado.

### F. API e Server Actions

- [ ] Todas as APIs validam autenticação e autorização.
- [ ] Inputs validados com schema (Zod, Yup, Joi, etc.).
- [ ] Erros da API não expõem detalhes internos do sistema.
- [ ] CORS configurado de forma restritiva.
- [ ] Headers de segurança configurados (HSTS, CSP, X-Frame-Options, etc.).
- [ ] Rate limiting em APIs públicas e internas.
- [ ] Paginação em endpoints que retornam listas.

### G. Configuração e Infraestrutura

- [ ] Credenciais e segredos nunca commitados no código.
- [ ] Variáveis de ambiente gerenciadas com segurança (Vercel, Supabase Vault).
- [ ] Ambientes separados: development, staging, production.
- [ ] Banco de dados não exposto publicamente.
- [ ] Backups automáticos e criptografados.
- [ ] Testes de restauração de backup periódicos.
- [ ] Dependências atualizadas e sem vulnerabilidades conhecidas.
- [ ] `npm audit` / `pnpm audit` sem vulnerabilidades críticas.

### H. Auditoria e Monitoramento

- [ ] Toda ação sensível registrada: quem, o quê, quando, onde, por quê.
- [ ] Logs imutáveis — nunca editáveis ou deletáveis pela aplicação.
- [ ] Monitoramento de tentativas de acesso suspeitas.
- [ ] Alertas para múltiplas falhas de login.
- [ ] Alertas para downloads em massa.
- [ ] Alertas para acessos fora do horário comum.

### I. Privacidade e Conformidade

- [ ] LGPD (Brasil) atendida.
- [ ] GDPR (Europa) atendida.
- [ ] Consentimento claro para coleta e processamento de dados.
- [ ] Direito ao esquecimento implementado (eliminação segura).
- [ ] Direito de acesso aos dados (exportação para o titular).
- [ ] Política de privacidade acessível no Centro de Confiança.
- [ ] Termos de uso claros.
- [ ] DPO ou canal de contato para questões de privacidade.

### J. Testes de Segurança

- [ ] Testes automatizados de isolamento multi-tenant.
- [ ] Testes de autenticação e autorização.
- [ ] Testes de upload malicioso.
- [ ] Testes de rate limiting.
- [ ] Testes de magic link expirado/inválido.
- [ ] Pentest manual antes do lançamento.
- [ ] Revisão de código focada em segurança.

## Formato de Output

Para cada item do checklist, responda:

- **Status:** ✅ Conforme | ⚠️ Parcial | ❌ Não conforme | ❓ Não aplicável
- **Evidência:** onde está implementado (arquivo, linha, configuração)
- **Risco:** Baixo | Médio | Alto | Crítico
- **Recomendação:** o que fazer se não estiver conforme

No final, forneça:

1. **Resumo executivo** dos principais riscos.
2. **Top 5 prioridades** de correção.
3. **Plano de ação** com tarefas sequenciais.
4. **Lista de arquivos/configurações revisados.**

## Regras de Execução

- Não altere código sem permissão. Aponte problemas e recomendações.
- Se encontrar uma vulnerabilidade crítica, sinalize imediatamente.
- Priorize correções que protegem dados de clientes finais.
- Sempre verifique se a correção proposta não quebra o isolamento multi-tenant.
- Mantenha o princípio de Zero Fricción — soluções de segurança não devem dificultar o usuário final.
```

---

## 3. Checklist Rápido de Segurança — MyDocSecure

Use este checklist para revisões rápidas entre releases.

### Autenticação
- [ ] Login com rate limiting
- [ ] Senhas hasheadas com Argon2id/bcrypt
- [ ] MFA para admins
- [ ] Magic links com expiração curta
- [ ] Logout invalida sessão

### Autorização
- [ ] RBAC no servidor
- [ ] `company_id` em todas as queries
- [ ] RLS ativado no PostgreSQL
- [ ] Cliente isolado no próprio caso

### Dados
- [ ] AES-256 em repouso
- [ ] TLS 1.3 em trânsito
- [ ] PII mascarado em logs
- [ ] URLs pré-assinadas expirando

### Aplicação
- [ ] Inputs validados por schema
- [ ] Proteção contra OWASP Top 10
- [ ] Headers de segurança configurados
- [ ] CORS restritivo
- [ ] Dependências sem vulnerabilidades críticas

### Infraestrutura
- [ ] Credenciais em variáveis de ambiente
- [ ] Banco não exposto
- [ ] Backups criptografados
- [ ] Ambientes separados

### Auditoria
- [ ] Logs de ações sensíveis
- [ ] Logs imutáveis
- [ ] Alertas de atividade suspeita
- [ ] Monitoramento ativo

### Conformidade
- [ ] LGPD
- [ ] GDPR
- [ ] Consentimento
- [ ] Direito ao esquecimento
- [ ] Política de privacidade

---

## 4. Conformidade com Normas Globais

| Norma | Requisitos principais no MyDocSecure |
|-------|--------------------------------------|
| **LGPD (Brasil)** | Consentimento, finalidade, necessidade, direitos do titular, segurança, relatório de incidentes, DPO. |
| **GDPR (Europa)** | Lawfulness, minimização, retificação, apagamento, portabilidade, DPO, notificação de brechas em 72h. |
| **ISO 27001** | Gestão de riscos, controles de acesso, criptografia, auditoria, continuidade, políticas de segurança. |
| **SOC 2 Type II** | Confidencialidade, disponibilidade, integridade, processamento, privacidade (Trust Services Criteria). |
| **OWASP ASVS** | Verificação de segurança de aplicações em 3 níveis de rigor. |

---

## 5. Regras Específicas contra Hacking

### Prevenção de Ataques Comuns

| Ataque | Proteção no MyDocSecure |
|--------|-------------------------|
| **SQL Injection** | Prepared statements, ORM, RLS |
| **XSS** | Escape de output, CSP, sanitização |
| **CSRF** | Tokens CSRF, SameSite cookies |
| **Brute Force** | Rate limiting, captcha, lockout temporário |
| **Session Hijacking** | HTTPS only, Secure/HttpOnly cookies, rotação de sessão |
| **IDOR** | Verificação de ownership em cada recurso |
| **Mass Assignment** | Whitelist de campos permitidos |
| **File Upload Exploits** | Validação MIME/extensão, scanner, storage privado |
| **SSRF** | Whitelist de URLs, validação de destino |
| **Clickjacking** | X-Frame-Options, CSP frame-ancestors |

### Detecção e Resposta

- Monitoramento de tentativas de login falhas.
- Alerta de acessos de novos dispositivos/localizações.
- Alerta de downloads em massa.
- Plano de resposta a incidentes documentado.
- Canal para reporte de vulnerabilidades.

---

## 6. Proteção contra Roubo de Dados

### Camadas de Proteção

1. **Criptografia em repouso** — documentos e dados sensíveis no banco.
2. **Criptografia em trânsito** — TLS 1.3 para todas as comunicações.
3. **Isolamento multi-tenant** — nenhuma empresa acessa dados de outra.
4. **Controle de acesso** — RBAC e permissões granulares.
5. **Auditoria** — quem acessou, baixou, alterou ou excluiu dados.
6. **Backups** — criptografados, testados, com retenção segura.
7. **Anonização/pseudonização** — quando possível, minimizar PII.
8. **DLP básico** — alertas para downloads anômalos.

### Em caso de vazamento

1. Contenção imediata.
2. Identificação do escopo.
3. Notificação às autoridades (LGPD/GDPR) no prazo legal.
4. Notificação aos titulares afetados.
5. Correção da vulnerabilidade.
6. Revisão e atualização de controles.

---

## 7. Como Usar este Prompt

1. Copie o Prompt Master acima.
2. Cole no Kimi Code, Kimi Work ou Kimi K3 Swarm Max (se a revisão for ampla).
3. Forneça acesso ao código e configuração do MyDocSecure.
4. Solicite a revisão completa.
5. Avalie o output e priorize correções.
6. Após correções, rode o prompt novamente para validar.

---

## 8. Revisão Contínua

Segurança não é evento único. Este prompt deve ser executado:

- Antes do lançamento do MVP.
- A cada release maior.
- Após alterações em autenticação, autorização, upload ou banco de dados.
- Após incidentes de segurança.
- A cada trimestre, como revisão preventiva.

---

> **Lembrete:** no MyDocSecure, segurança e Zero Fricción não se opõem. A confiança é transmitida de forma simples e visível, sem exigir do usuário final conhecimento técnico.
