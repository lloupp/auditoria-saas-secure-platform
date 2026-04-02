import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  console.log("🌱 Populando banco de dados com dados de demonstração...\n");

  // Limpar dados existentes
  await db.finding.deleteMany();
  await db.auditJob.deleteMany();
  await db.user.deleteMany();

  // Usuários
  await db.user.createMany({
    data: [
      { email: "admin@auditoria.saas", name: "Admin", tenantId: "org_test_123", userId: "user_test_admin" },
      { email: "dev@acme.com", name: "Dev Lead", tenantId: "org_test_123", userId: "user_test_dev" },
    ],
  });

  // Job 1 – Completo, score alto
  const job1 = await db.auditJob.create({
    data: {
      tenantId: "org_test_123",
      repoUrl: "https://github.com/acme-corp/backend-api",
      requestedBy: "admin@auditoria.saas",
      status: "completed",
      score: 92,
      bluebookPath: "/audits/acme-backend-api.md",
      finishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      findings: {
        create: [
          {
            tenantId: "org_test_123",
            severity: "MEDIUM",
            title: "Dependency: lodash@4.17.15 com CVE-2021-23337",
            description: "Versão vulnerável do lodash detectada. Atualizar para >=4.17.21.",
            status: "open",
          },
          {
            tenantId: "org_test_123",
            severity: "LOW",
            title: "HTTP Strict-Transport-Security ausente",
            description: "Header HSTS não configurado. Adicionar Strict-Transport-Security: max-age=31536000.",
            status: "resolved",
          },
          {
            tenantId: "org_test_123",
            severity: "INFO",
            title: "X-Content-Type-Options não configurado",
            description: "Header de segurança opcional ausente.",
            status: "resolved",
          },
        ],
      },
    },
  });

  // Job 2 – Completo, score baixo (reprovado)
  const job2 = await db.auditJob.create({
    data: {
      tenantId: "org_test_123",
      repoUrl: "https://github.com/acme-corp/legacy-app",
      requestedBy: "dev@acme.com",
      status: "completed",
      score: 54,
      finishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      findings: {
        create: [
          {
            tenantId: "org_test_123",
            severity: "CRITICAL",
            title: "SQL Injection em /api/users?search=",
            description: "Input do usuário concatenado diretamente na query SQL sem sanitização. Exploração trivial possível.",
            status: "open",
          },
          {
            tenantId: "org_test_123",
            severity: "CRITICAL",
            title: "Credenciais hardcoded em config.js",
            description: "AWS_SECRET_KEY e DB_PASSWORD encontrados em texto puro no repositório.",
            status: "open",
          },
          {
            tenantId: "org_test_123",
            severity: "HIGH",
            title: "JWT sem expiração configurada",
            description: "Tokens JWT emitidos sem exp claim. Tokens nunca expiram.",
            status: "open",
          },
          {
            tenantId: "org_test_123",
            severity: "HIGH",
            title: "CORS configurado para *",
            description: "Access-Control-Allow-Origin: * permite requisições de qualquer origem.",
            status: "open",
          },
          {
            tenantId: "org_test_123",
            severity: "MEDIUM",
            title: "Rate limiting ausente na autenticação",
            description: "Endpoint /login sem limitação de tentativas. Suscetível a brute-force.",
            status: "open",
          },
          {
            tenantId: "org_test_123",
            severity: "MEDIUM",
            title: "Logs expondo dados pessoais",
            description: "console.log registra passwords e tokens em texto puro.",
            status: "false_positive",
          },
        ],
      },
    },
  });

  // Job 3 – Em execução
  await db.auditJob.create({
    data: {
      tenantId: "org_test_123",
      repoUrl: "https://github.com/acme-corp/frontend-saas",
      requestedBy: "admin@auditoria.saas",
      status: "running",
    },
  });

  // Job 4 – Falhou
  await db.auditJob.create({
    data: {
      tenantId: "org_test_123",
      repoUrl: "https://github.com/acme-corp/data-pipeline",
      requestedBy: "dev@acme.com",
      status: "failed",
    },
  });

  // Job 5 – Completo, aprovado
  await db.auditJob.create({
    data: {
      tenantId: "org_test_123",
      repoUrl: "https://github.com/acme-corp/auth-service",
      requestedBy: "admin@auditoria.saas",
      status: "completed",
      score: 96,
      finishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      findings: {
        create: [
          {
            tenantId: "org_test_123",
            severity: "INFO",
            title: "Dependency audit: 2 pacotes desatualizados",
            description: "Pacotes minor outdated sem CVEs conhecidos.",
            status: "resolved",
          },
        ],
      },
    },
  });

  console.log("✅ Seed concluído!\n");
  console.log(`   Jobs criados: 5`);
  console.log(`   Job 1 (backend-api): score 92 ✅`);
  console.log(`   Job 2 (legacy-app): score 54 🚨 (2 CRITICAL)`);
  console.log(`   Job 3 (frontend): em execução ⏳`);
  console.log(`   Job 4 (data-pipeline): falhou ❌`);
  console.log(`   Job 5 (auth-service): score 96 ✅`);
  console.log(`\n👉 Acesse http://localhost:3000 para ver o dashboard\n`);
}

main()
  .catch((e) => {
    console.error("❌ Seed falhou:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
