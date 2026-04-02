# Plano Arquitetural – Plataforma SaaS de Auditoria de Segurança Automatizada

## 1. Pesquisa & Análise Inicial
- Levantar e documentar requisitos funcionais e não funcionais para auditoria automatizada via conexão de repositório.
- Definir critérios de sucesso de pentest automatizado, geração de laudos e políticas/padrões de conformidade.

## 2. Macrodivisão Modular (um PR por etapa)
1. Provisionar monorepo (Next.js+TypeScript+Turborepo)
2. Backend: API para orquestração de auditorias com motor plugável (integração @007)
3. Módulo de ingestão OAuth/repos: conectar repositórios clientes (GitHub/GitLab/Bitbucket)
4. Core de job queue seguro: execução do motor de auditoria e isolamento de workspace por cliente
5. Banco Postgres (provisionamento, seed com modelo seguro)
6. Rotina backend: geração automática de relatórios e upload seguro
7. Backend: endpoint de policies/bluebook pós-auditoria (integração @security-bluebook-builder)
8. Frontend: dashboard com autenticação, exibição dos laudos, download de policies e KPIs
9. Infra: CI/CD, lint, deploy seguro, env-var management, segredos, logging

## 3. Gate de Revisão Adversarial
- Cada módulo só é considerado apto após revisão crítica independente.

## 4. Registro e Documentação
- Planejamento salvo em `/tasks/blueprint-out.md` e versionado.
- Todos os passos documentam contexto, branch base, checklist individual e rollback.

---

# App Builder – Setup Base

- Tipo detectado: SaaS seguro (template nextjs-saas/monorepo-turborepo)
- Stack recomendada:
  - Frontend: Next.js 16, Typescript 5.7+, Tailwind CSS v4, React 19 Server/Actions
  - Backend: Next.js API Routes/Hono (Edge), Node.js 23, Zod/TypeBox
  - Banco: PostgreSQL (Supabase/Neon), Prisma/Drizzle
  - Autenticação: Auth.js (v5)/Clerk
  - Estrutura: `src/features/`, `src/server/`, `prisma/`, path aliases no tsconfig, isolamento de features
- Próximo passo: executar scaffolding conforme estrutura proposta e aprovar checklist de diretórios básicos antes de prosseguir para integrações.
