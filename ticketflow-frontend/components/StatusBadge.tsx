export type TicketStatus = 'open' | 'in_progress' | 'closed';

export function StatusBadge({ status }: { status: TicketStatus }) {
  const cfg = {
    open:        { label: "Aberto",       color: "var(--status-open)",       bg: "#f59e0b18" },
    in_progress: { label: "Em andamento", color: "var(--status-in-progress)", bg: "#4f7ef718" },
    closed:      { label: "Fechado",      color: "var(--status-closed)",     bg: "#22c55e18" },
  }[status];

  return (
    <span style={{
      background: cfg.bg,
      color: cfg.color,
    }} className="font-mono text-[11px] font-medium px-2 py-0.5 rounded tracking-[0.02em] whitespace-nowrap">
      {cfg.label}
    </span>
  );
}
