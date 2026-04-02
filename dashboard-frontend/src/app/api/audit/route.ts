import { NextRequest, NextResponse } from "next/server";
import { getTenantDb } from "@/server/db";
import { auth } from "@clerk/nextjs/server";
import { runScannerJob } from "@/server/scanner/service";

async function getContextDb() {
  const { orgId } = await auth();
  if (!orgId) return null;
  return getTenantDb(orgId);
}

export async function GET(req: NextRequest) {
  const db = (await getContextDb()) as any;
  if (!db) {
    return NextResponse.json({ error: "Contexto de Organização é obrigatório" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit") ?? 50);
  const status = searchParams.get("status");

  const jobs = await db.auditJob.findMany({
    where: status ? { status } : undefined,
    orderBy: { startedAt: "desc" },
    take: limit,
    include: {
      findings: {
        select: { severity: true, status: true },
      },
    },
  });

  return NextResponse.json({ data: jobs, total: jobs.length });
}

export async function POST(req: NextRequest) {
  const { orgId } = await auth();
  if (!orgId) {
    return NextResponse.json({ error: "Contexto de Organização é obrigatório" }, { status: 401 });
  }
  const db = getTenantDb(orgId) as any;

  try {
    const body = await req.json();
    const { repoUrl, requestedBy } = body as { repoUrl?: string; requestedBy?: string };

    if (!repoUrl || !repoUrl.trim()) {
      return NextResponse.json({ error: "repoUrl é obrigatório" }, { status: 400 });
    }

    // Valida formato básico de URL
    const urlPattern = /^https?:\/\/.+/i;
    if (!urlPattern.test(repoUrl.trim())) {
      return NextResponse.json({ error: "repoUrl deve ser uma URL válida" }, { status: 400 });
    }

    // 1. Create the Audit Job record (Status: QUEUED/RUNNING)
    const job = await db.auditJob.create({
      data: {
        tenantId: orgId,
        repoUrl: repoUrl.trim(),
        requestedBy: requestedBy?.trim() ?? "api",
        status: "running",
      },
    });

    // 2. Trigger the Scanner Job in "Background"
    // Since Next.js Edge/Serverless environments have limits, for this MVP
    // we fire it off and don't await the long-running task.
    // In production, we'd use BullMQ/Redis or a cloud dynamic worker.
    runScannerJob(job.id, job.repoUrl, orgId).catch(err => {
      console.error(`[API /audit] Background job failed for ${job.id}:`, err);
    });

    return NextResponse.json({ data: job }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/audit]", err);
    return NextResponse.json({ error: "Erro interno ao criar auditoria" }, { status: 500 });
  }
}
