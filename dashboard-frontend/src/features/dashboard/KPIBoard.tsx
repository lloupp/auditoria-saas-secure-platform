import type { DashboardStats } from "@/server/actions";

interface KPIBoardProps {
  stats: DashboardStats;
}

function KPICard({
  label,
  value,
  sub,
  color = "accent",
  icon,
  delay = 0,
}: {
  label: string;
  value: string | number;
  sub?: string;
  color?: "accent" | "danger" | "warning" | "info" | "success" | "muted";
  icon: string;
  delay?: number;
}) {
  const colorMap = {
    accent:  { text: "#00d4aa", bg: "#00d4aa18", border: "#00d4aa30" },
    danger:  { text: "#f87171", bg: "#ef444418", border: "#ef444430" },
    warning: { text: "#fbbf24", bg: "#f59e0b18", border: "#f59e0b30" },
    info:    { text: "#60a5fa", bg: "#3b82f618", border: "#3b82f630" },
    success: { text: "#4ade80", bg: "#22c55e18", border: "#22c55e30" },
    muted:   { text: "#94a3b8", bg: "#64748b18", border: "#64748b30" },
  };
  const c = colorMap[color];

  return (
    <div
      className="card animate-fade-in"
      style={{
        animationDelay: `${delay}ms`,
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ color: "var(--muted)", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
          {label}
        </span>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: c.bg,
            border: `1px solid ${c.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1rem",
          }}
        >
          {icon}
        </div>
      </div>
      <div style={{ fontSize: "2rem", fontWeight: 800, color: c.text, lineHeight: 1 }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{sub}</div>
      )}
    </div>
  );
}

export function KPIBoard({ stats }: KPIBoardProps) {
  const successRate =
    stats.totalJobs > 0
      ? Math.round((stats.completedJobs / stats.totalJobs) * 100)
      : 0;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "1rem",
      }}
    >
      <KPICard
        label="Total de Auditorias"
        value={stats.totalJobs}
        sub={`${stats.runningJobs} em execução`}
        color="accent"
        icon="🔍"
        delay={0}
      />
      <KPICard
        label="Concluídas"
        value={stats.completedJobs}
        sub={`Taxa: ${successRate}%`}
        color="success"
        icon="✅"
        delay={60}
      />
      <KPICard
        label="Score Médio"
        value={stats.averageScore !== null ? `${stats.averageScore}` : "—"}
        sub="de 100 pontos"
        color={
          stats.averageScore === null
            ? "muted"
            : stats.averageScore >= 89
            ? "success"
            : stats.averageScore >= 70
            ? "warning"
            : "danger"
        }
        icon="🛡️"
        delay={120}
      />
      <KPICard
        label="Críticos / High"
        value={`${stats.criticalCount + stats.highCount}`}
        sub={`${stats.criticalCount} críticos, ${stats.highCount} altos`}
        color={stats.criticalCount > 0 ? "danger" : "warning"}
        icon="🚨"
        delay={180}
      />
      <KPICard
        label="Falhas"
        value={stats.failedJobs}
        sub="jobs com erro"
        color={stats.failedJobs > 0 ? "danger" : "muted"}
        icon="❌"
        delay={240}
      />
    </div>
  );
}
