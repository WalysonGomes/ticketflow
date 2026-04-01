"use client";

import { useState, useCallback, useEffect } from "react";
import { Header } from "@/components/Header";
import { TicketForm } from "@/components/TicketForm";
import { FilterBar } from "@/components/FilterBar";
import { TicketCard, Ticket } from "@/components/TicketCard";
import { TicketStatus } from "@/components/StatusBadge";
import { api } from "@/lib/api";

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 gap-3">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="8" width="30" height="26" rx="3" stroke="var(--text-muted)" strokeWidth="1.5"/>
        <line x1="11" y1="17" x2="29" y2="17" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="11" y1="23" x2="23" y2="23" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="11" y1="29" x2="19" y2="29" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <p className="m-0 font-sans text-[14px] text-[var(--text-muted)]">
        Nenhum chamado encontrado
      </p>
      <p className="m-0 font-sans text-[13px] text-[var(--text-muted)]">
        Abra o primeiro chamado ao lado.
      </p>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-4 flex flex-col gap-2.5">
      {[60, 180, 130, 90].map((w, i) => (
        <div key={i} style={{ width: w, height: i === 1 ? 16 : 12 }} className="bg-[var(--bg-elevated)] rounded animate-shimmer" />
      ))}
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 gap-3">
      <p className="m-0 font-sans text-[14px] text-[var(--text-muted)]">
        Não foi possível carregar os chamados.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="border border-[var(--border)] rounded-md px-3 py-1.5 font-sans text-[12px] text-[var(--text-secondary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  );
}

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const data = await api.tickets.list();
      setTickets(data);
    } catch {
      setLoadError("Não foi possível carregar os chamados.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const run = async () => {
      setLoading(true);
      setLoadError(null);

      try {
        const data = await api.tickets.list();
        if (!active) return;
        setTickets(data);
      } catch {
        if (!active) return;
        setLoadError("Não foi possível carregar os chamados.");
      } finally {
        if (active) setLoading(false);
      }
    };

    run();

    return () => {
      active = false;
    };
  }, []);

  const handleCreated = useCallback((ticket: Ticket) => {
    setTickets((prev) => [ticket, ...prev]);
  }, []);

  const handleStatusChange = useCallback(async (id: string, newStatus: TicketStatus) => {
    const updatedTicket = await api.tickets.update(id, { status: newStatus });

    setTickets((prev) =>
      prev.map((t) => (t.id === id ? updatedTicket : t))
    );
  }, []);

  const filtered = tickets.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] font-sans">
      <Header totalCount={tickets.length} />

      <main className="max-w-[1200px] mx-auto px-4 md:px-8 py-7 grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6 items-start">
        <div className="md:sticky md:top-6">
          <TicketForm onCreated={handleCreated} />
        </div>

        <div>
          <FilterBar
            statusFilter={statusFilter}
            priorityFilter={priorityFilter}
            onStatusChange={setStatusFilter}
            onPriorityChange={setPriorityFilter}
          />

          {loading ? (
            <div className="flex flex-col gap-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : loadError ? (
            <ErrorState onRetry={loadTickets} />
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
