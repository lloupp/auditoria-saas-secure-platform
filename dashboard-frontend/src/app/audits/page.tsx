import Link from "next/link";
import { getRecentJobs } from "@/server/actions";
import { NewAuditDrawer } from "@/features/dashboard/NewAuditDrawer";
import { Header } from "@/shared/components/Header";

export const metadata = {
  title: "Auditorias | AuditoriaSaaS",
  description: "Histórico completo de auditorias de segurança.",
};

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { icon: string; color: string; label: string }> = {
    running:   { icon: "⏳", color: "#fbbf24", label: "Running" },
    completed: { icon: "✅", color: "#4ade80", label: "Completed" },
    failed:    { icon: "❌", color: "#f87171", label: "Failed" },
  };
  const { icon, color, label } = map[status] ?? map.failed;
  return (
    <span style={{ color, fontWeight: 600, fontSize: "0.82rem" }}>
      {icon} {label}
    </span>
  );
}

export default async function AuditsPage() {
  const jobs = await getRecentJobs(50);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--background)" }}>
      <Header />

      <main style={{ flex: 1, maxWidth: 1280, width: "100%", margin: "0 auto", padding: "2rem 1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Page title */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800 }}>Histórico de Auditorias</h1>
            <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: "0.85rem" }}>
              {jobs.length} auditoria{jobs.length !== 1 ? "s" : ""} encontrada{jobs.length !== 1 ? "s" : ""}
            </p>
          </div>
          <NewAuditDrawer />
        </div>

        {/* Table */}
        {jobs.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "4rem", color: "var(--muted)" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.5rem" }}>Nenhuma auditoria ainda</div>
            <div style={{ fontSize: "0.85rem" }}>Use o botão acima para iniciar sua primeira análise de segurança.</div>
          </div>
        ) : (
          <div className="card animate-fade-in" style={{ padding: 0, overflow: "hidden" }}>
            <table>
              <thead>
                <tr>
                  <th style={{ paddingLeft: "1.25rem" }}>#</th>
                  <th>Repositório</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Findings</th>
                  <th>Solicitado por</th>
                  <th>Iniciado em</th>
                  <th style={{ paddingRight: "1.25rem" }}>Concluído em</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job: any) => {
                  const critical = (job.findings as any[]).filter((f: any) => f.severity === "CRITICAL").length;
                  const high     = (job.findings as any[]).filter((f: any) => f.severity === "HIGH").length;
                  const medium   = (job.findings as any[]).filter((f: any) => f.severity === "MEDIUM").length;
                  const low      = (job.findings as any[]).filter((f: any) => f.severity === "LOW").length;
                  const total    = (job.findings as any[]).length;

                  return (
                    <tr key={job.id} className="animate-fade-in">
                      <td style={{ paddingLeft: "1.25rem", color: "var(--muted)", fontFamily: "var(--font-geist-mono)", fontSize: "0.75rem" }}>
                        {job.id}
                      </td>
                      <td>
                        <Link href={`/audits/${job.id}`} style={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.8rem", color: "#00d4aa", textDecoration: "none" }}>
                          {job.repoUrl.replace(/https?:\/\/(www\.)?github\.com\//, "")}
                        </Link>
                      </td>
                      <td><StatusBadge status={job.status} /></td>
                      <td>
                        {job.score !== null ? (
                          <span style={{ fontWeight: 800, fontSize: "1rem", color: job.score >= 89 ? "#4ade80" : job.score >= 70 ? "#fbbf24" : "#f87171" }}>
                            {job.score}
                          </span>
                        ) : <span style={{ color: "var(--muted)" }}>—</span>}
                      </td>
                      <td>
                        {total === 0 ? (
                          <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>—</span>
                        ) : (
                          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                            {critical > 0 && <span className="badge badge-critical">{critical}C</span>}
                            {high > 0     && <span className="badge badge-high">{high}H</span>}
                            {medium > 0   && <span className="badge badge-medium">{medium}M</span>}
                            {low > 0      && <span className="badge badge-low">{low}L</span>}
                          </div>
                        )}
                      </td>
                      <td style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{job.requestedBy}</td>
                      <td style={{ color: "var(--muted)", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                        {new Date(job.startedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td style={{ paddingRight: "1.25rem", color: "var(--muted)", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                        {job.finishedAt
                          ? new Date(job.finishedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <footer style={{ borderTop: "1px solid #1e2d3d", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--muted)" }}>
        <span>🛡️ AuditoriaSaaS — Security Gate: score mínimo 89/100</span>
        <span>© {new Date().getFullYear()} — acme-corp</span>
      </footer>
    </div>
  );
}
