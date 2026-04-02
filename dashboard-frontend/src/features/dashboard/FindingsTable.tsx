interface Finding {
  id: number;
  severity: string;
  title: string;
  description: string;
  status: string;
  createdAt: Date | string;
  auditJob?: {
    id: number;
    repoUrl: string;
  };
}

interface FindingsTableProps {
  findings: Finding[];
  showRepo?: boolean;
}

const SEVERITY_ORDER: Record<string, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
  INFO: 4,
};

function SeverityBadge({ severity }: { severity: string }) {
  const cls: Record<string, string> = {
    CRITICAL: "badge badge-critical",
    HIGH: "badge badge-high",
    MEDIUM: "badge badge-medium",
    LOW: "badge badge-low",
    INFO: "badge badge-info",
  };
  const dot: Record<string, string> = {
    CRITICAL: "#f87171",
    HIGH: "#fb923c",
    MEDIUM: "#fbbf24",
    LOW: "#60a5fa",
    INFO: "#a78bfa",
  };
  return (
    <span className={cls[severity] ?? "badge badge-info"}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: dot[severity] ?? "#a78bfa",
          display: "inline-block",
        }}
      />
      {severity}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; label: string }> = {
    open:           { cls: "badge badge-open",     label: "Aberto" },
    resolved:       { cls: "badge badge-resolved", label: "Resolvido" },
    false_positive: { cls: "badge badge-fp",       label: "Falso Positivo" },
  };
  const { cls, label } = map[status] ?? { cls: "badge badge-open", label: status };
  return <span className={cls}>{label}</span>;
}

export function FindingsTable({ findings, showRepo = false }: FindingsTableProps) {
  const sorted = [...findings].sort(
    (a, b) => (SEVERITY_ORDER[a.severity] ?? 5) - (SEVERITY_ORDER[b.severity] ?? 5)
  );

  if (sorted.length === 0) {
    return (
      <div
        style={{
          padding: "3rem",
          textAlign: "center",
          color: "var(--muted)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <span style={{ fontSize: "2rem" }}>🎉</span>
        <span style={{ fontWeight: 600 }}>Nenhum finding encontrado</span>
        <span style={{ fontSize: "0.8rem" }}>Execute uma auditoria para ver os resultados aqui.</span>
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Severidade</th>
            <th>Título</th>
            <th>Descrição</th>
            {showRepo && <th>Repositório</th>}
            <th>Status</th>
            <th>Detectado</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((f) => (
            <tr key={f.id} className="animate-fade-in">
              <td style={{ color: "var(--muted)", fontFamily: "var(--font-geist-mono)", fontSize: "0.75rem" }}>
                {f.id}
              </td>
              <td>
                <SeverityBadge severity={f.severity} />
              </td>
              <td style={{ fontWeight: 600, maxWidth: 240 }}>
                {f.title}
              </td>
              <td
                style={{
                  color: "var(--muted)",
                  fontSize: "0.8rem",
                  maxWidth: 360,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={f.description}
              >
                {f.description}
              </td>
              {showRepo && f.auditJob && (
                <td
                  style={{
                    fontFamily: "var(--font-geist-mono)",
                    fontSize: "0.72rem",
                    color: "var(--muted)",
                    maxWidth: 200,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={f.auditJob.repoUrl}
                >
                  {f.auditJob.repoUrl.replace(/https?:\/\/(www\.)?github\.com\//, "")}
                </td>
              )}
              <td>
                <StatusBadge status={f.status} />
              </td>
              <td style={{ color: "var(--muted)", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                {new Date(f.createdAt).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "short",
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
