"use server";

import { db } from "@/server/db";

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
  const [jobs, findings] = await Promise.all([
    db.auditJob.findMany({ select: { status: true, score: true } }),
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
  return db.auditJob.findMany({
    orderBy: { startedAt: "desc" },
    take: limit,
    include: {
      findings: {
        select: { severity: true, status: true },
      },
    },
  });
}

export async function getRecentFindings(limit = 20) {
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
  return db.auditJob.create({
    data: { repoUrl, requestedBy, status: "running" },
  });
}
