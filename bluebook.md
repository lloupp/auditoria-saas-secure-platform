# Security Bluebook – SaaS de Auditoria de Segurança (Gerado automaticamente)

## 1. Escopo e Premissas
Sistema: Plataforma SaaS para auditoria automatizada de repositórios de código de clientes.
Modelo multi-tenant, processamento de dados sensíveis (tokens de acesso, possíveis PIIs técnicas).
- TODO: detalhar se há dados financeiros, PHI, PCI ou apenas técnicos.
- TODO: confirmar provedores de autenticação (atualmente OAuth/Clerk).
- TRUST BOUNDARY: Cliente → Backend (API isolada) → Subagente auditoria (@007) → Banco (Postgres/Supabase)

## 2. Threat Model (STRIDE + PASTA)
- Todas as superfícies críticas mapeadas: ingestão de repositório, armazenamento de outputs, entrega de relatórios.
- Ameaças priorizadas: spoofing de credenciais, disclosure de dados, privilege escalation, supply chain.
- Controles propostos em cada etapa (MUST): autenticação obrigatória, segregação de tenants e recursos, sanitarização de inputs, logs de auditoria imutáveis.

## 3. Classificação e Tratamento de Dados
- Dados sensíveis (MUST): tokens OAuth, outputs de auditoria, laudos, configurações do cliente.
- Dados normais (SHOULD): logs de sistema, rastreamento de execução.
- Retenção: outputs de auditoria → 12 meses (CAN customizar). Logs: 90 dias mínimo.
- TODO: mapear se há dados de terceiros/conectores extras.

## 4. Políticas de Autenticação e Sessão
- MUST usar provedores sólidos (OAuth, Auth.js 5+ ou Clerk).
- Sessões expiram em 24h ou logout. Uma sessão por device.
- Permitir SSO empresarial (SHOULD, se cliente exigir).

## 5. Armazenamento, Logs e Auditoria
- Banco Postgres segregado por cliente (MUST). Seed seguro, backups diários.
- Logs com rastreio de toda ação crítica.
- Outputs dos jobs armazenados versionados; histórico à prova de modificação (MUST).

## 6. Gate de Segurança e Checklist
ANTES DE PRODUÇÃO, TODO deploy precisa passar:
- Auditoria 007 concluída, score mínimo 89/100.
- Sem segredos expostos no código/base.
- Linters/CI aprovados.
- Revisão adversarial independente.
- Grep de segredos, dependências e pontos críticos,
- Backup válido e restore testado nas últimas 48 horas.

## 7. Incidente e Resposta
Mini-runbook:
- Vazamento de segredo: revogação imediata, alerta dashboard, audit trail obrigatório, playbook de rotação automática.
- Prompt injection/jailbreak: isolar agente, re-treinar prompt, revisar logs e rotacionar credenciais.
- Falha de acesso indevido: analisar logs, comunicar cliente afetado e rodar auditoria urgente.

## 8. Regras MUST / SHOULD / CAN
- Toda recomendação marcada como MUST: bloqueia deploy caso não cumprida.
- SHOULD: desejável para score máximo e contratos enterprise.
- CAN: recomendações contextuais, customizáveis por cliente.

## 9. Out-of-Scope/Assunções
- Nenhum dado PCI/finanças sensíveis presente por design (a revisar por cliente).
- API de callbacks de auditoria sempre protegida/com log obrigatório.

---
Documento técnico gerado automaticamente. Revise, personalize e publique via dashboard.