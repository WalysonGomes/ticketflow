"use client";

import { useState } from "react";

function FilterPill({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: active ? "var(--accent)" : hover ? "var(--bg-elevated)" : "var(--bg-surface)",
        borderColor: active ? "var(--accent)" : "var(--border)",
        color: active ? "#ffffff" : "var(--text-secondary)",
        fontWeight: active ? 600 : 400,
      }}
      className="border rounded-full px-3.5 py-1 font-sans text-[12px] cursor-pointer transition-colors duration-150 leading-[20px]"
    >
      {label}
    </button>
  );
}

const STATUS_PILLS = [
  { value: "all",         label: "Todos"         },
  { value: "open",        label: "Aberto"        },
  { value: "in_progress", label: "Em andamento"  },
  { value: "closed",      label: "Fechado"       },
];

interface FilterBarProps {
  statusFilter: string;
  priorityFilter: string;
  onStatusChange: (status: string) => void;
  onPriorityChange: (priority: string) => void;
}

export function FilterBar({ statusFilter, priorityFilter, onStatusChange, onPriorityChange }: FilterBarProps) {
  return (
    <div className="flex gap-2 items-center flex-wrap mb-4">
      {STATUS_PILLS.map((p) => (
        <FilterPill
          key={p.value}
          label={p.label}
          active={statusFilter === p.value}
          onClick={() => onStatusChange(p.value)}
        />
      ))}

      <select
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value)}
        className="ml-auto bg-[var(--bg-elevated)] border border-[var(--border)] rounded-md px-3 py-1.5 font-sans text-[12px] text-[var(--text-secondary)] cursor-pointer outline-none"
      >
        <option value="all">Todas prioridades</option>
        <option value="high">Alta</option>
        <option value="medium">Média</option>
        <option value="low">Baixa</option>
      </select>
    </div>
  );
}
