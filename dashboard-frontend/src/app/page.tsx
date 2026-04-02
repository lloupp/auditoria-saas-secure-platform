import { getDashboardStats, getRecentJobs, getRecentFindings } from "@/server/actions";
import { KPIBoard } from "@/features/dashboard/KPIBoard";
import { SecurityScoreCard } from "@/features/dashboard/SecurityScoreCard";
import { FindingsTable } from "@/features/dashboard/FindingsTable";
import { NewAuditDrawer } from "@/features/dashboard/NewAuditDrawer";

// ─── Header ──────────────────────────────────────────────────────────────────
function Header() {
  return (
    <header
      style={{
        background: "#0d1424",
        borderBottom: "1px solid #1e2d3d",
        padding: "0 2rem",
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(8px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "linear-gradient(135deg, #00d4aa, #0891b2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1rem",
            boxShadow: "0 0 12px #00d4aa40",
          }}
        >
          🛡️
        </div>
        <span style={{ fontWeight: 800, fontSize: "1rem", letterSpacing: "-0.02em" }}>
          AuditoriaSaaS
        </span>
        <span
          style={{
            fontSize: "0.65rem",
            fontWeight: 600,
            background: "#00d4aa20",
            color: "#00d4aa",
            border: "1px solid #00d4aa40",
            borderRadius: 999,
            padding: "1px 8px",
            letterSpacing: "0.08em",
          }}
        >
          BETA
        </span>
      </div>

      <nav style={{ display: "flex", gap: "0.25rem" }}>
        {[
          { label: "Dashboard", href: "/" },
          { label: "Auditorias",  href: "/audits" },
          { label: "Relatórios",  href: "#" },
          { label: "Configurações", href: "#" },
        ].map(({ label, href }, i) => (
          <a
            key={label}
            href={href}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: "0.85rem",
              fontWeight: 500,
              color: i === 0 ? "#00d4aa" : "#64748b",
              background: i === 0 ? "#00d4aa15" : "transparent",
              textDecoration: "none",
              transition: "all 0.15s",
            }}
          >
            {label}
          </a>
        ))}
      </nav>

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #00d4aa, #0891b2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.85rem",
            fontWeight: 700,
            color: "#0a0e1a",
          }}
        >
          A
        </div>
        <div>
          <div style={{ fontSize: "0.8rem", fontWeight: 600, lineHeight: 1.2 }}>Admin</div>
          <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>acme-corp</div>
        </div>
      </div>
    </header>
  );
}

function Section({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>{title}</h2>
          {subtitle && (
            <p style={{ margin: "2px 0 0", fontSize: "0.8rem", color: "var(--muted)" }}>{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function JobsList({ jobs }: { jobs: Awaited<ReturnType<typeof getRecentJobs>> }) {
  if (jobs.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>
        <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🔍</div>
        <div style={{ fontWeight: 600 }}>Nenhuma auditoria ainda</div>
        <div style={{ fontSize: "0.8rem", marginTop: "0.25rem" }}>Use o botão acima para iniciar sua primeira auditoria.</div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 0, overflow: "hidden" }}>
      <table>
        <thead>
          <tr>
            <th style={{ paddingLeft: "1.25rem" }}>Repositório</th>
            <th>Status</th>
            <th>Score</th>
            <th>Findings</th>
            <th>Solicitado por</th>
            <th style={{ paddingRight: "1.25rem" }}>Iniciado em</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const critical = job.findings.filter((f) => f.severity === "CRITICAL").length;
            const high     = job.findings.filter((f) => f.severity === "HIGH").length;
            const total    = job.findings.length;

            return (
              <tr key={job.id} className="animate-fade-in">
                <td style={{ paddingLeft: "1.25rem" }}>
                  <a
                    href={`/audits/${job.id}`}
                    style={{
                      fontFamily: "var(--font-geist-mono)",
                      fontSize: "0.8rem",
                      color: "#00d4aa",
                      textDecoration: "none",
                    }}
                  >
                    {job.repoUrl.replace(/https?:\/\/(www\.)?github\.com\//, "")}
                  </a>
                </td>
                <td>
                  <span className={`status-${job.status}`} style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                    {job.status === "running" && "⏳ "}
                    {job.status === "completed" && "✅ "}
                    {job.status === "failed" && "❌ "}
                    {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                  </span>
                </td>
                <td>
                  {job.score !== null ? (
                    <span style={{ fontWeight: 800, fontSize: "1rem", color: job.score >= 89 ? "#4ade80" : job.score >= 70 ? "#fbbf24" : "#f87171" }}>
                      {job.score}
                    </span>
                  ) : (
                    <span style={{ color: "var(--muted)" }}>—</span>
                  )}
                </td>
                <td>
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                    {total === 0 ? (
                      <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>—</span>
                    ) : (
                      <>
                        {critical > 0 && <span className="badge badge-critical">{critical} crítico{critical > 1 && "s"}</span>}
                        {high > 0    && <span className="badge badge-high">{high} alto{high > 1 && "s"}</span>}
                        {total - critical - high > 0 && <span className="badge badge-medium">+{total - critical - high}</span>}
                      </>
                    )}
                  </div>
                </td>
                <td style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{job.requestedBy}</td>
                <td style={{ paddingRight: "1.25rem", color: "var(--muted)", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                  {new Date(job.startedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function EmptyHero() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "4rem 2rem", textAlign: "center", gap: "1rem" }}>
      <div
        style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #00d4aa20, #0891b220)", border: "2px solid #00d4aa30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}
        className="animate-pulse-ring"
      >
        🛡️
      </div>
      <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800 }}>Bem-vindo ao AuditoriaSaaS</h1>
      <p style={{ margin: 0, color: "var(--muted)", maxWidth: 400, lineHeight: 1.6 }}>
        Plataforma de auditoria automatizada de segurança. Use o botão acima para iniciar sua primeira análise.
      </p>
    </div>
  );
}

export default async function DashboardPage() {
  const [stats, recentJobs, recentFindings] = await Promise.all([
    getDashboardStats(),
    getRecentJobs(8),
    getRecentFindings(20),
  ]);

  const lastCompletedJob = recentJobs.find((j) => j.status === "completed");
  const isEmpty = stats.totalJobs === 0;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      <main style={{ flex: 1, maxWidth: 1280, width: "100%", margin: "0 auto", padding: "2rem 1.5rem", display: "flex", flexDirection: "column", gap: "2rem" }}>
        {isEmpty ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
            <NewAuditDrawer />
            <EmptyHero />
          </div>
        ) : (
          <>
            <Section title="Visão Geral" subtitle="Métricas consolidadas de todas as auditorias">
              <KPIBoard stats={stats} />
            </Section>

            <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "1.5rem", alignItems: "start" }}>
              <SecurityScoreCard
                score={stats.averageScore}
                repoUrl={lastCompletedJob?.repoUrl}
                jobId={lastCompletedJob?.id}
                completedAt={lastCompletedJob?.finishedAt}
              />

              <Section
                title="Auditorias Recentes"
                subtitle={`${stats.totalJobs} job${stats.totalJobs !== 1 ? "s" : ""} no total`}
                action={<NewAuditDrawer />}
              >
                <JobsList jobs={recentJobs} />
              </Section>
            </div>

            <Section
              title="Findings Recentes"
              subtitle={`Últimas ${recentFindings.length} vulnerabilidades detectadas, ordenadas por severidade`}
              action={
                <button className="btn-ghost" id="export-findings-btn">
                  ⬇ Exportar CSV
                </button>
              }
            >
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <FindingsTable findings={recentFindings} showRepo />
              </div>
            </Section>
          </>
        )}
      </main>

      <footer style={{ borderTop: "1px solid #1e2d3d", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", color: "var(--muted)" }}>
        <span>🛡️ AuditoriaSaaS — Security Gate ativo: score mínimo 89/100</span>
        <span>© {new Date().getFullYear()} — Tenant: acme-corp</span>
      </footer>
    </div>
  );
}
