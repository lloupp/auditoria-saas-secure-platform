import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";

export async function GET(req: NextRequest) {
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

    const job = await db.auditJob.create({
      data: {
        repoUrl: repoUrl.trim(),
        requestedBy: requestedBy?.trim() ?? "api",
        status: "running",
      },
    });

    return NextResponse.json({ data: job }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/audit]", err);
    return NextResponse.json({ error: "Erro interno ao criar auditoria" }, { status: 500 });
  }
}
