interface SecurityScoreCardProps {
  score: number | null;
  jobId?: number;
  repoUrl?: string;
  completedAt?: Date | string | null;
}

function ScoreGauge({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const clamp = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamp / 100) * circumference;

  const color =
    score >= 89
      ? "#22c55e"
      : score >= 70
      ? "#f59e0b"
      : "#ef4444";

  const label =
    score >= 89 ? "Aprovado" : score >= 70 ? "Atenção" : "Reprovado";
  const labelColor =
    score >= 89 ? "#4ade80" : score >= 70 ? "#fbbf24" : "#f87171";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
      <div style={{ position: "relative", width: 140, height: 140 }}>
        <svg width={140} height={140} style={{ transform: "rotate(-90deg)" }}>
          {/* Track */}
          <circle
            cx={70}
            cy={70}
            r={radius}
            fill="none"
            stroke="#1e2d3d"
            strokeWidth={10}
          />
          {/* Progress */}
          <circle
            cx={70}
            cy={70}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: "stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)",
              filter: `drop-shadow(0 0 6px ${color}80)`,
            }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: "2rem", fontWeight: 800, color, lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>/ 100</span>
        </div>
      </div>
      <span
        style={{
          fontSize: "0.75rem",
          fontWeight: 700,
          color: labelColor,
          background: `${labelColor}20`,
          border: `1px solid ${labelColor}40`,
          borderRadius: 999,
          padding: "2px 12px",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function SecurityScoreCard({ score, jobId, repoUrl, completedAt }: SecurityScoreCardProps) {
  const repoName = repoUrl ? repoUrl.replace(/https?:\/\/(www\.)?github\.com\//, "") : null;

  return (
    <div className="card animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>
            Score de Segurança
          </h2>
          {repoName && (
            <p style={{ margin: "4px 0 0", fontSize: "0.825rem", color: "var(--foreground)", opacity: 0.7 }}>
              {repoName}
            </p>
          )}
        </div>
        {jobId && (
          <span style={{ fontSize: "0.7rem", color: "var(--muted)", background: "#1e2d3d", padding: "3px 8px", borderRadius: 6 }}>
            Job #{jobId}
          </span>
        )}
      </div>

      {score !== null ? (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <ScoreGauge score={score} />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", padding: "1.5rem 0" }}>
          <div style={{ fontSize: "2.5rem" }}>⏳</div>
          <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Auditoria em andamento…</span>
        </div>
      )}

      {score !== null && score < 89 && (
        <div
          style={{
            background: "#ef444412",
            border: "1px solid #ef444430",
            borderRadius: 8,
            padding: "10px 14px",
            fontSize: "0.8rem",
            color: "#f87171",
          }}
        >
          ⚠️ Score abaixo do mínimo para produção (89/100). Resolva os findings críticos antes do deploy.
        </div>
      )}

      {completedAt && (
        <div style={{ fontSize: "0.72rem", color: "var(--muted)", textAlign: "center" }}>
          Última auditoria:{" "}
          {new Date(completedAt).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      )}
    </div>
  );
}
