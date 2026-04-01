"use client";

import { useState } from "react";
import { PriorityBadge, TicketPriority } from "./PriorityBadge";
import { StatusBadge, TicketStatus } from "./StatusBadge";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  requester: string;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  updated_at: string;
}

function timeAgo(iso: string) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `há ${mins}min`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `há ${h}h`;
  return `há ${Math.floor(h / 24)}d`;
}

function ActionButton({ label, onClick, disabled, variant = "default" }: { label: string, onClick: () => void, disabled?: boolean, variant?: "default" | "danger" }) {
  const [hover, setHover] = useState(false);
  const color = variant === "danger" ? "var(--priority-high)" : "var(--text-secondary)";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover && !disabled ? "var(--bg-elevated)" : "transparent",
        color: disabled ? "var(--text-muted)" : color,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
      className="border border-[var(--border)] rounded-md px-3 py-1.5 font-sans text-[12px] font-medium transition-colors leading-none"
    >
      {disabled ? "···" : label}
    </button>
  );
}

export function TicketCard({ ticket, onStatusChange }: { ticket: Ticket, onStatusChange: (id: string, status: TicketStatus) => Promise<void> }) {
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [hover, setHover] = useState(false);

  const handleAction = async (newStatus: TicketStatus) => {
    setActionError(null);
    setActionLoading(true);

    try {
      await onStatusChange(ticket.id, newStatus);
    } catch {
      setActionError("Não foi possível atualizar o status.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        borderColor: hover ? "var(--accent)" : "var(--border)",
      }}
      className="bg-[var(--bg-surface)] border rounded-lg p-4 flex flex-col gap-2.5 transition-colors duration-200"
    >
      <div className="flex justify-between items-center">
        <PriorityBadge priority={ticket.priority} />
        <StatusBadge status={ticket.status} />
      </div>

      <p className="m-0 font-sans font-semibold text-[15px] text-[var(--text-primary)] leading-snug">
        {ticket.title}
      </p>

      <p className="m-0 font-sans text-[13px] text-[var(--text-secondary)] leading-relaxed line-clamp-2">
        {ticket.description}
      </p>

      <div className="flex gap-4">
        <span className="font-sans text-[12px] text-[var(--text-muted)]">
          👤 {ticket.requester}
        </span>
        <span className="font-sans text-[12px] text-[var(--text-muted)]">
          🕐 {timeAgo(ticket.created_at)}
        </span>
      </div>

      {ticket.status !== "closed" && (
        <>
          <div className="border-t border-[var(--border)] mt-0.5" />
          <div className="flex gap-2 flex-wrap">
            {ticket.status === "open" && (
              <ActionButton
                label="Iniciar atendimento"
                onClick={() => handleAction("in_progress")}
                disabled={actionLoading}
              />
            )}
            {ticket.status === "in_progress" && (
              <ActionButton
                label="Fechar chamado"
                onClick={() => handleAction("closed")}
                disabled={actionLoading}
                variant="danger"
              />
            )}
          </div>
          {actionError && (
            <p className="m-0 font-sans text-[12px] text-[var(--priority-high)]">
              {actionError}
            </p>
          )}
        </>
      )}

      {ticket.status === "closed" && (
        <p className="m-0 font-sans text-[12px] text-[var(--text-muted)] italic">
          Encerrado
        </p>
      )}
    </div>
  );
}
