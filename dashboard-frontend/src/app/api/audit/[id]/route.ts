import { NextRequest, NextResponse } from "next/server";
import { getTenantDb } from "@/server/db";
import { auth } from "@clerk/nextjs/server";

async function getContextDb() {
  const { orgId } = await auth();
  if (!orgId) return null;
  return getTenantDb(orgId);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const db = (await getContextDb()) as any;
  if (!db) {
    return NextResponse.json({ error: "Contexto de Organização é obrigatório" }, { status: 401 });
  }

  const { id } = await params;
  const jobId = Number(id);

  if (isNaN(jobId)) {
    return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  }

  const job = await db.auditJob.findUnique({
    where: { id: jobId },
    include: { findings: true },
  });

  if (!job) {
    return NextResponse.json({ error: "Auditoria não encontrada" }, { status: 404 });
  }

  return NextResponse.json({ data: job });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const db = (await getContextDb()) as any;
  if (!db) {
    return NextResponse.json({ error: "Contexto de Organização é obrigatório" }, { status: 401 });
  }

  const { id } = await params;
  const jobId = Number(id);

  if (isNaN(jobId)) {
    return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { status, score, finishedAt } = body as {
      status?: string;
      score?: number;
      finishedAt?: string;
    };

    const job = await db.auditJob.update({
      where: { id: jobId },
      data: {
        ...(status && { status }),
        ...(score !== undefined && { score }),
        ...(finishedAt && { finishedAt: new Date(finishedAt) }),
      },
    });

    return NextResponse.json({ data: job });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar auditoria" }, { status: 500 });
  }
}
