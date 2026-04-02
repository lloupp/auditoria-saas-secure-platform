"use server";

import { auth } from "@clerk/nextjs/server";
import { getTenantDb } from "@/server/db";

/**
 * Helper to get the scoped DB instance for the current user's organization.
 */
async function getContextDb() {
  const { orgId } = await auth();
  
  if (!orgId) {
    throw new Error("SEC_TENANT_MISSING: Para acessar estatísticas de auditoria, você deve estar em uma Organização ativa.");
  }
  
  return getTenantDb(orgId);
}

export interface DashboardStats {
  totalJobs: number;
  completedJobs: number;
  failedJobs: number;
  runningJobs: number;
  averageScore: number | null;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await getContextDb();

  // The Prisma extension automatically injects { where: { tenantId } } in all calls below
  const [jobs, findings] = await Promise.all([
    db.auditJob.findMany({ 
      select: { status: true, score: true } 
    }),
    db.finding.groupBy({
      by: ["severity"],
      _count: { severity: true },
    }),
  ]);

  const completed = jobs.filter((j) => j.status === "completed");
  const scores = completed.map((j) => j.score).filter((s): s is number => s !== null);
  const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

  const countBySeverity = (sev: string) =>
    findings.find((f) => f.severity === sev)?._count.severity ?? 0;

  return {
    totalJobs: jobs.length,
    completedJobs: completed.length,
    failedJobs: jobs.filter((j) => j.status === "failed").length,
    runningJobs: jobs.filter((j) => j.status === "running").length,
    averageScore: avg,
    criticalCount: countBySeverity("CRITICAL"),
    highCount: countBySeverity("HIGH"),
    mediumCount: countBySeverity("MEDIUM"),
    lowCount: countBySeverity("LOW"),
  };
}

export async function getRecentJobs(limit = 10) {
  const db = await getContextDb();

  return db.auditJob.findMany({
    orderBy: { startedAt: "desc" },
    take: limit,
    include: {
      findings: {
        select: { severity: true, status: true },
        // Tenant boundary is enforced at the AuditJob level, 
        // with findings filtered by their own tenantId field.
      },
    },
  });
}

export async function getRecentFindings(limit = 20) {
  const db = await getContextDb();

  return db.finding.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      auditJob: {
        select: { repoUrl: true, id: true },
      },
    },
  });
}

export async function createAuditJob(repoUrl: string, requestedBy: string) {
  const db = await getContextDb();

  // TenantId is automatically injected into 'data' by Prisma extensions
  return db.auditJob.create({
    data: { repoUrl, requestedBy, status: "running" },
  });
}
