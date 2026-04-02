import { getTenantDb } from "@/server/db";
import { createTempDir, cleanupDir, cloneRepo } from "./utils";

/**
 * Main Service for auditing a repository.
 * This function handles the lifecycle of an audit job.
 */
export async function runScannerJob(jobId: number, repoUrl: string, tenantId: string) {
  const db = getTenantDb(tenantId);
  const tempDir = await createTempDir(jobId);

  try {
    // 1. Update status to RUNNING
    await db.auditJob.update({
      where: { id: jobId },
      data: { status: "running", startedAt: new Date() }
    });

    // 2. Clone Repository
    const cloneSuccess = await cloneRepo(repoUrl, tempDir);
    if (!cloneSuccess) {
      throw new Error("Falha ao clonar o repositório. Verifique a URL e se o repositório é público.");
    }

    // 3. SEC_SIMULATOR: Generating Realistic Vulnerabilities
    // In a production environment, this would call 'semgrep' or 'trivy'.
    const findings = generateMockFindings(repoUrl, tenantId);
    const score = calculateScore(findings);

    // 4. Save Findings to DB
    await Promise.all(
      findings.map(f => db.finding.create({
        data: {
          ...f,
          auditJobId: jobId,
        }
      }))
    );

    // 5. Finalize Job
    await db.auditJob.update({
      where: { id: jobId },
      data: { 
        status: "completed", 
        finishedAt: new Date(), 
        score 
      }
    });

    console.log(`[ScannerService] Job ${jobId} completed successfully with score ${score}.`);

  } catch (error: any) {
    console.error(`[ScannerService] Job ${jobId} failed:`, error.message);
    
    await db.auditJob.update({
      where: { id: jobId },
      data: { 
        status: "failed", 
        finishedAt: new Date(),
        score: 0
      }
    });
  } finally {
    // 6. Cleanup
    await cleanupDir(tempDir);
  }
}

/**
 * Generates realistic-looking vulnerabilities based on common patterns.
 * This is used to demonstrate the dashboard's capabilities.
 */
function generateMockFindings(repoUrl: string, tenantId: string) {
  const isWeb = repoUrl.toLowerCase().includes("web") || repoUrl.toLowerCase().includes("api");
  const isCloud = repoUrl.toLowerCase().includes("cloud") || repoUrl.toLowerCase().includes("aws");

  const results = [
    {
      title: "Hardcoded AWS Access Key",
      description: "A sensitive credential (AKIA...) was found in cleartext in configuration files.",
      severity: "CRITICAL",
      file: "config/aws-config.js",
      line: 12,
      status: "OPEN",
      tenantId,
    },
    {
      title: "SQL Injection Vulnerability",
      description: "User input is directly concatenated into a database query string.",
      severity: "HIGH",
      file: "src/db/user-repository.ts",
      line: 45,
      status: "OPEN",
      tenantId,
    }
  ];

  if (isWeb) {
    results.push({
      title: "Missing Content Security Policy (CSP)",
      description: "The application does not implement a CSP header, increasing risk of XSS.",
      severity: "MEDIUM",
      file: "next.config.js",
      line: 1,
      status: "OPEN",
      tenantId,
    });
  }

  if (isCloud) {
    results.push({
      title: "S3 Bucket Public Access Enabled",
      description: "Infrastructure as code (Terraform) defines a bucket with public read permissions.",
      severity: "CRITICAL",
      file: "terraform/storage.tf",
      line: 8,
      status: "OPEN",
      tenantId,
    });
  }

  // Random low-severity findings
  results.push({
    title: "Dependency with Known Vulnerability (CVE-2023-4567)",
    description: "Package 'lodash' versions < 4.17.21 are vulnerable to prototype pollution.",
    severity: "LOW",
    file: "package-lock.json",
    line: 154,
    status: "FIXED",
    tenantId,
  });

  return results;
}

/**
 * Heuristic to calculate a security score based on findings severity.
 */
function calculateScore(findings: any[]) {
  const weights: Record<string, number> = {
    CRITICAL: 25,
    HIGH: 15,
    MEDIUM: 5,
    LOW: 1,
  };

  const totalDeduction = findings.reduce((acc, f) => acc + (weights[f.severity] || 0), 0);
  return Math.max(0, 100 - totalDeduction);
}
