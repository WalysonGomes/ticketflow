"use client";

import { useState } from "react";
import { TicketPriority } from "./PriorityBadge";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="m-0 font-mono text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-[0.1em]">
      {children}
    </p>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block mb-1.5 font-sans text-[12px] font-medium text-[var(--text-secondary)]">
      {children}
    </label>
  );
}

function SubmitButton({ submitState, onClick }: { submitState: "idle" | "loading" | "success", onClick: () => void }) {
  const [hover, setHover] = useState(false);
  const busy = submitState === "loading";
  const success = submitState === "success";

  return (
    <button
      onClick={onClick}
      disabled={busy || success}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: success ? "#16a34a" : hover && !busy ? "var(--accent-hover)" : "var(--accent)",
        cursor: busy || success ? "default" : "pointer",
        transform: hover && !busy && !success ? "translateY(-1px)" : "translateY(0)",
      }}
      className="w-full border-none rounded-md px-4 py-2.5 font-sans text-[14px] font-semibold text-white transition-all duration-150"
    >
      {busy ? "Enviando..." : success ? "✓ Criado!" : "+ Abrir chamado"}
    </button>
  );
}

import { Ticket } from "./TicketCard";
import { api } from "@/lib/api";

const BLANK = { title: "", description: "", requester: "", priority: "medium" as TicketPriority };

export function TicketForm({ onCreated }: { onCreated: (ticket: Ticket) => void }) {
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success">("idle");
  const [apiError, setApiError] = useState<string | null>(null);

  const inputClass = (hasError?: boolean) => `
    w-full bg-[var(--bg-elevated)] border rounded-md px-3 py-2 font-sans text-[13px] text-[var(--text-primary)] outline-none box-border transition-colors duration-150
    ${hasError ? 'border-[var(--priority-high)]' : 'border-[var(--border)]'}
  `;

  const bind = (key: keyof typeof BLANK) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((err) => ({ ...err, [key]: false }));
      if (apiError) setApiError(null);
    },
  });

  const validate = () => {
    const e: Record<string, boolean> = {};
    if (!form.title.trim()) e.title = true;
    if (!form.description.trim()) e.description = true;
    if (!form.requester.trim()) e.requester = true;
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    setErrors({});
    setApiError(null);
    setSubmitState("loading");

    try {
      const newTicket = await api.tickets.create({
        title: form.title,
        description: form.description,
        requester: form.requester,
        priority: form.priority,
      });

      onCreated(newTicket);
      setSubmitState("success");
      setForm(BLANK);
      setTimeout(() => setSubmitState("idle"), 1600);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Erro ao criar chamado");
      setSubmitState("idle");
    }
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-5 flex flex-col gap-3.5">
      <SectionLabel>Novo chamado</SectionLabel>

      <div>
        <FieldLabel>Título</FieldLabel>
        <input
          placeholder="Descreva o problema brevemente"
          className={inputClass(errors.title)}
          {...bind("title")}
        />
      </div>

      <div>
        <FieldLabel>Descrição</FieldLabel>
        <textarea
          placeholder="Detalhe o que está acontecendo..."
          rows={3}
          className={`${inputClass(errors.description)} resize-y`}
          {...bind("description")}
        />
      </div>

      <div>
        <FieldLabel>Solicitante</FieldLabel>
        <input
          placeholder="Seu nome"
          className={inputClass(errors.requester)}
          {...bind("requester")}
        />
      </div>

      <div>
        <FieldLabel>Prioridade</FieldLabel>
        <select
          className={`${inputClass(false)} cursor-pointer appearance-none pr-8`}
          {...bind("priority")}
        >
          <option value="low">● Baixa</option>
          <option value="medium">● Média</option>
          <option value="high">● Alta</option>
        </select>
      </div>

      {apiError && (
        <div className="text-[var(--priority-high)] text-[13px] font-sans bg-[var(--priority-high)]/10 p-2.5 rounded-md border border-[var(--priority-high)]/20">
          {apiError}
        </div>
      )}

      <SubmitButton submitState={submitState} onClick={handleSubmit} />
    </div>
  );
}
