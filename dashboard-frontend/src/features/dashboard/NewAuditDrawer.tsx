"use client";

import { useState, useTransition } from "react";

interface NewAuditDrawerProps {
  onCreated?: () => void;
}

export function NewAuditDrawer({ onCreated }: NewAuditDrawerProps) {
  const [open, setOpen] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleOpen() {
    setOpen(true);
    setError(null);
    setSuccess(false);
    setRepoUrl("");
  }
  function handleClose() {
    if (isPending) return;
    setOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ repoUrl, requestedBy: "admin@auditoria.saas" }),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data.error ?? "Erro ao criar auditoria");
          return;
        }

        setSuccess(true);
        setTimeout(() => {
          setOpen(false);
          setSuccess(false);
          onCreated?.();
          window.location.reload();
        }, 1200);
      } catch {
        setError("Erro de rede. Verifique sua conexão.");
      }
    });
  }

  const presets = [
    "https://github.com/acme-corp/new-service",
    "https://github.com/acme-corp/payment-api",
    "https://github.com/acme-corp/auth-v2",
  ];

  return (
    <>
      {/* Trigger Button */}
      <button className="btn-primary" id="new-audit-btn" onClick={handleOpen}>
        + Nova Auditoria
      </button>

      {/* Backdrop */}
      {open && (
        <div
          onClick={handleClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "#00000070",
            backdropFilter: "blur(4px)",
            zIndex: 100,
            animation: "fadeIn 0.2s ease",
          }}
        />
      )}

      {/* Drawer */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: 440,
          background: "#0d1424",
          borderLeft: "1px solid #1e2d3d",
          zIndex: 101,
          display: "flex",
          flexDirection: "column",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s cubic-bezier(.4,0,.2,1)",
          boxShadow: open ? "-20px 0 60px #00000060" : "none",
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: "1.25rem 1.5rem",
            borderBottom: "1px solid #1e2d3d",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>Nova Auditoria</h2>
            <p style={{ margin: "2px 0 0", fontSize: "0.78rem", color: "var(--muted)" }}>
              Informe o repositório para iniciar a análise de segurança
            </p>
          </div>
          <button
            onClick={handleClose}
            style={{
              background: "transparent",
              border: "1px solid #1e2d3d",
              borderRadius: 8,
              color: "var(--muted)",
              cursor: "pointer",
              padding: "4px 10px",
              fontSize: "1rem",
              lineHeight: 1,
              transition: "all 0.15s",
            }}
          >
            ✕
          </button>
        </div>

        {/* Drawer Body */}
        <form onSubmit={handleSubmit} style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>
          <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.25rem", flex: 1 }}>

            {/* Repo URL input */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                URL do Repositório *
              </label>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "#111827",
                  border: `1px solid ${error ? "#ef4444" : "#1e2d3d"}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  gap: 8,
                  transition: "border-color 0.15s",
                }}
              >
                <span style={{ fontSize: "1.1rem" }}>🔗</span>
                <input
                  id="repo-url-input"
                  type="url"
                  value={repoUrl}
                  onChange={(e) => { setRepoUrl(e.target.value); setError(null); }}
                  placeholder="https://github.com/org/repositorio"
                  required
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "var(--foreground)",
                    fontSize: "0.875rem",
                  }}
                />
              </div>
              {error && (
                <p style={{ margin: 0, fontSize: "0.78rem", color: "#f87171" }}>⚠ {error}</p>
              )}
            </div>

            {/* Presets */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>Sugestões rápidas:</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRepoUrl(p)}
                    style={{
                      background: "#111827",
                      border: "1px solid #1e2d3d",
                      borderRadius: 8,
                      color: "#00d4aa",
                      fontSize: "0.78rem",
                      fontFamily: "var(--font-geist-mono)",
                      padding: "7px 12px",
                      textAlign: "left",
                      cursor: "pointer",
                      transition: "border-color 0.15s",
                    }}
                  >
                    {p.replace("https://github.com/", "")}
                  </button>
                ))}
              </div>
            </div>

            {/* Info box */}
            <div
              style={{
                background: "#00d4aa10",
                border: "1px solid #00d4aa25",
                borderRadius: 10,
                padding: "12px 14px",
                fontSize: "0.8rem",
                color: "#94a3b8",
                lineHeight: 1.6,
              }}
            >
              <strong style={{ color: "#00d4aa" }}>🛡️ O que será auditado:</strong>
              <ul style={{ margin: "6px 0 0", paddingLeft: "1.2rem" }}>
                <li>Dependências com CVEs conhecidos</li>
                <li>Segredos e credenciais expostos</li>
                <li>Configurações inseguras (CORS, headers, JWT)</li>
                <li>Vulnerabilidades de injeção (SQL, XSS, SSRF)</li>
              </ul>
            </div>
          </div>

          {/* Drawer Footer */}
          <div
            style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid #1e2d3d",
              display: "flex",
              gap: "0.75rem",
            }}
          >
            <button
              type="button"
              className="btn-ghost"
              onClick={handleClose}
              disabled={isPending}
              style={{ flex: 1, justifyContent: "center" }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isPending || success || !repoUrl.trim()}
              id="submit-audit-btn"
              style={{
                flex: 2,
                justifyContent: "center",
                opacity: isPending || !repoUrl.trim() ? 0.6 : 1,
              }}
            >
              {success ? "✅ Auditoria criada!" : isPending ? "⏳ Enviando…" : "🚀 Iniciar Auditoria"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
