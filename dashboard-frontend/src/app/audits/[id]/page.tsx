import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/server/db";
import { SecurityScoreCard } from "@/features/dashboard/SecurityScoreCard";
import { FindingsTable } from "@/features/dashboard/FindingsTable";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return {
    title: `Auditoria #${id} | AuditoriaSaaS`,
    description: `Detalhe da auditoria de segurança #${id}.`,
  };
}

export default async function AuditDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jobId = Number(id);

  if (isNaN(jobId)) notFound();

  const job = await db.auditJob.findUnique({
    where: { id: jobId },
    include: { findings: { orderBy: { createdAt: "desc" } } },
  });

  if (!job) notFound();

  const repoName = job.repoUrl.replace(/https?:\/\/(www\.)?github\.com\//, "");
  const openFindings    = job.findings.filter((f) => f.status === "open").length;
  const resolvedFindings = job.findings.filter((f) => f.status === "resolved").length;
  const critical = job.findings.filter((f) => f.severity === "CRITICAL").length;
  const high     = job.findings.filter((f) => f.severity === "HIGH").length;

  const statusColor: Record<string, string> = {
    running:   "#fbbf24",
    completed: "#4ade80",
    failed:    "#f87171",
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header style={{ background: "#0d1424", borderBottom: "1px solid #1e2d3d", padding: "0 2rem", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #00d4aa, #0891b2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", boxShadow: "0 0 12px #00d4aa40" }}>🛡️</div>
          <span style={{ fontWeight: 800, fontSize: "1rem" }}>AuditoriaSaaS</span>
          <span style={{ fontSize: "0.65rem", fontWeight: 600, background: "#00d4aa20", color: "#00d4aa", border: "1px solid #00d4aa40", borderRadius: 999, padding: "1px 8px" }}>BETA</span>
        </div>
        <nav style={{ display: "flex", gap: "0.25rem" }}>
          {[
            { label: "Dashboard", href: "/" },
            { label: "Auditorias", href: "/audits", active: true },
            { label: "Relatórios", href: "#" },
            { label: "Configurações", href: "#" },
          ].map(({ label, href, active }) => (
            <a key={label} href={href} style={{ padding: "6px 14px", borderRadius: 8, fontSize: "0.85rem", fontWeight: 500, color: active ? "#00d4aa" : "#64748b", background: active ? "#00d4aa15" : "transparent", textDecoration: "none" }}>
              {label}
            </a>
          ))}
        </nav>
        <Link href="/audits" style={{ fontSize: "0.82rem", color: "var(--muted)", textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
          ← Voltar
        </Link>
      </header>

      <main style={{ flex: 1, maxWidth: 1280, width: "100%", margin: "0 auto", padding: "2rem 1.5rem", display: "flex", flexDirection: "column", gap: "2rem" }}>

        {/* Breadcrumb + Title */}
        <div className="animate-fade-in">
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.78rem", color: "var(--muted)", marginBottom: "0.75rem" }}>
            <Link href="/" style={{ color: "var(--muted)", textDecoration: "none" }}>Dashboard</Link>
            <span>/</span>
            <Link href="/audits" style={{ color: "var(--muted)", textDecoration: "none" }}>Auditorias</Link>
            <span>/</span>
            <span style={{ color: "var(--foreground)" }}>#{job.id}</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, fontFamily: "var(--font-geist-mono)", color: "#00d4aa" }}>
                {repoName}
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.4rem", flexWrap: "wrap" }}>
                <span style={{ color: statusColor[job.status], fontWeight: 600, fontSize: "0.85rem" }}>
                  {job.status === "running" && "⏳ Em andamento"}
                  {job.status === "completed" && "✅ Concluído"}
                  {job.status === "failed" && "❌ Falhou"}
                </span>
                <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                  Iniciado em {new Date(job.startedAt).toLocaleString("pt-BR")}
                </span>
                {job.finishedAt && (
                  <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                    · Concluído em {new Date(job.finishedAt).toLocaleString("pt-BR")}
                  </span>
                )}
              </div>
            </div>
            <a
              href={job.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              🔗 Ver repositório
            </a>
          </div>
        </div>

        {/* Stats bar */}
        <div
          className="animate-fade-in"
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "0.75rem" }}
        >
          {[
            { label: "Total de Findings", value: job.findings.length, color: "#94a3b8" },
            { label: "Abertos",   value: openFindings,    color: "#f87171" },
            { label: "Resolvidos", value: resolvedFindings, color: "#4ade80" },
            { label: "Críticos",   value: critical,  color: "#f87171" },
            { label: "Altos",      value: high,      color: "#fb923c" },
          ].map(({ label, value, color }) => (
            <div key={label} className="card" style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <span style={{ fontSize: "0.7rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>{label}</span>
              <span style={{ fontSize: "1.75rem", fontWeight: 800, color, lineHeight: 1 }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Score + Findings */}
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "1.5rem", alignItems: "start" }}>
          <SecurityScoreCard
            score={job.score}
            repoUrl={job.repoUrl}
            jobId={job.id}
            completedAt={job.finishedAt}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>Findings Detectados</h2>
                <p style={{ margin: "2px 0 0", fontSize: "0.8rem", color: "var(--muted)" }}>
                  {job.findings.length} finding{job.findings.length !== 1 ? "s" : ""} — ordenados por severidade
                </p>
              </div>
              {job.bluebookPath && (
                <a
                  href={job.bluebookPath}
                  className="btn-ghost"
                  style={{ fontSize: "0.8rem" }}
                >
                  📄 Bluebook
                </a>
              )}
            </div>
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <FindingsTable findings={job.findings} />
            </div>
          </div>
        </div>

        {/* Metadata card */}
        <div className="card animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <h2 style={{ margin: 0, fontSize: "0.85rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Informações da Auditoria
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            {[
              { label: "Job ID",          value: `#${job.id}` },
              { label: "Solicitado por",  value: job.requestedBy },
              { label: "Repositório",     value: job.repoUrl },
              { label: "Status",          value: job.status },
              { label: "Score",           value: job.score !== null ? `${job.score}/100` : "Pendente" },
              { label: "Bluebook",        value: job.bluebookPath ?? "—" },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: "0.72rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>{label}</div>
                <div style={{ fontSize: "0.85rem", marginTop: 2, fontFamily: label === "Repositório" || label === "Job ID" ? "var(--font-geist-mono)" : undefined, color: label === "Repositório" ? "#00d4aa" : undefined, wordBreak: "break-all" }}>
                  {value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer style={{ borderTop: "1px solid #1e2d3d", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--muted)" }}>
        <span>🛡️ AuditoriaSaaS — Security Gate: score mínimo 89/100</span>
        <span>© {new Date().getFullYear()} — acme-corp</span>
      </footer>
    </div>
  );
}
