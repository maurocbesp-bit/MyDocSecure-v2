# Visão do Produto — MyDocSecure

## O que estamos construindo

**MyDocSecure** é uma plataforma SaaS multi-tenant projetada para resolver um problema específico: **organizar a relação documental entre empresas e seus clientes finais**.

Não é um Dropbox. Não é um DocuSign. É uma **ponte documental** entre empresa e cliente, pensada para ser tão simples que o usuário final nem perceba que está usando um software.

Uma plataforma SaaS chamada **MyDocSecure** onde empresas de serviços (inicialmente escritórios de advocacia e consultorias) podem:

- Criar casos de documentos.
- Solicitar documentos aos clientes de forma estruturada.
- Receber, organizar e revisar arquivos em um portal seguro.
- Comunicar-se com clientes sem depender de WhatsApp ou e-mail.
- Manter um histórico completo de auditoria.

## O Problema

Empresas perdem horas solicitando documentos por e-mail, WhatsApp e telefone. Clientes ficam confusos sobre o que enviar, como enviar e se está seguro. O resultado: processos lentos, documentos perdidos e frustração dos dois lados.

## A Solução

Um portal onde o cliente recebe um link seguro, vê exatamente o que falta e envia em menos de 3 minutos — **sem criar conta, sem senha, sem fricção**.

## Modelo de Negócio SaaS

A plataforma será vendida em planos de assinatura mensal:

| Plano | Preço | Clientes | Storage |
|-------|-------|----------|---------|
| Básico | €19/mês | 100 | 5 GB |
| Profissional | €49/mês | 500 | 50 GB |
| Empresa | €99/mês | Ilimitados | 200 GB |

## Nicho Inicial

O primeiro mercado será o **Brasil**, onde já existem contatos em:

- Escritórios de advocacia
- Assessorias contábeis
- Despachantes

## Expansão de Nichos

A arquitetura multi-tenant permite vender a mesma plataforma para qualquer negócio que precise coletar documentos de clientes:

- Imobiliárias
- Corretoras de seguros
- Consultorias
- Arquitetos
- Clínicas
- RH

## Diferencial Competitivo

1. **Multi-empresa nativo** — cada cliente da plataforma é um tenant isolado.
2. **Experiência do cliente sem login** — link seguro, sem senha, sem cadastro.
3. **Foco em fluxo de trabalho** — não é apenas armazenamento, é orquestração de solicitações.
4. **Design Calm Enterprise** — premium, simples, sem complexidade desnecessária.
5. **Auditoria completa** — cada ação registrada para setores sensíveis.

## Objetivos de 90 Dias

1. **Fase 1 (30 dias):** terminar o MVP e testar com contatos no Brasil.
2. **Fase 2 (30 dias):** incorporar feedback, corrigir erros e preparar landing page com lista de espera.
3. **Fase 3 (30 dias):** conseguir 5 a 10 clientes piloto e coletar depoimentos.

## Visão Internacional

O projeto é pensado como um **produto internacional desde o primeiro dia**:

- Detecção automática de idioma do dispositivo (PT, ES, EN).
- Arquitetura flexível para diferentes normativas de privacidade (LGPD, GDPR).
- Experiência que transcende fronteiras, mantendo a mesma simplicidade.

## Stack Recomendada (MVP)

| Camada | Tecnologia | Justificativa |
|--------|------------|---------------|
| Framework | Next.js 15+ (App Router) | Código real, Server Components, escalável |
| Banco de dados | PostgreSQL (via Supabase/Neon) | RLS nativo para isolamento multi-tenant |
| Auth | Supabase Auth | Magic links para portal do cliente sem senha |
| Storage | Supabase Storage / S3 | Criptografia at-rest, URLs pré-assinadas |
| Hospedagem | Vercel | Deploy simples, performance global |
| Monorepo | pnpm + Turborepo | Escalável, uma pessoa consegue manter |

## Status Atual

🚧 **Blueprint 6 — Arquitetura do Sistema** em andamento.

Blueprints já definidos:
- Blueprint 1-4: Experiência do profissional + Portal do Cliente + Filosofia de design
- Blueprint 5: Segurança, Privacidade e Confiança
- Blueprint 6 (próximo): Arquitetura do Sistema — modelo de dados, serviços internos, escalabilidade

## Métricas de Sucesso

- MRR (Monthly Recurring Revenue)
- Clientes ativos e em trial
- Documentos submetidos por cliente
- Tempo médio para completar um caso
- Taxa de retenção mensal
- Tempo médio para o cliente completar o upload (< 3 minutos)
