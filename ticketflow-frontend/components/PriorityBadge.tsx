export type TicketPriority = 'low' | 'medium' | 'high';

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const cfg = {
    low:    { label: "BAIXA",  color: "var(--priority-low)"    },
    medium: { label: "MÉDIA",  color: "var(--priority-medium)" },
    high:   { label: "ALTA",   color: "var(--priority-high)"   },
  }[priority];

  return (
    <span style={{ color: cfg.color }} className="inline-flex items-center gap-[5px] font-mono text-[11px] font-medium tracking-[0.05em]">
      <span className="text-[7px]">●</span>
      {cfg.label}
    </span>
  );
}
