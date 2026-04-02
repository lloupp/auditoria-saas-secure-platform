FASE 2 – Integração do motor de auditoria automatizada (skill @007)

1. Engine de auditoria RESUMO:
- Núcleo do backend consome @007 como subagente responsável pelas 6 fases (conforme manual): mapeamento, threat modeling (STRIDE+PASTA), checklist técnico OWASP, Red Team/ataque, Blue Team/defesa, scoring e veredito final
- Comunicação via API/queue isolada – backend orquestra e aciona @007 por job/processo separado para cada repositório
- Cada execução de auditoria gera output padronizado salvo em tasks/subagent_out.md, pronto para ingestão pelo pipeline, geração do relatório e validação de conformidade.
2. Checklist de integração:
- Backend implementa workers/eventos para acionar @007 e monitorar progresso via files ou filas seguras
- Output obrigatório: relatório na estrutura 007 (resumo, mapa de ataque, vulnerabilidades, threat model, correções, hardening, scoring, veredito)
- Todo output versionado e armazenado para compliance/auditoria posterior
- Logs de auditoria e status do job expostos via dashboard seguro apenas para o usuário autenticado
3. Próximos passos:
- Homologar integração, validar outputs dos jobs em tasks/subagent_out.md
- Após validação, prosseguir para etapa de geração automatizada de relatório e bluebook
