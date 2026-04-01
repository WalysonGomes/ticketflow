export function Header({ totalCount }: { totalCount: number }) {
  return (
    <header className="bg-[var(--bg-surface)] border-b border-[var(--border)] px-4 md:px-8 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <polygon
            points="11,1.5 19.5,6.25 19.5,15.75 11,20.5 2.5,15.75 2.5,6.25"
            stroke="var(--accent)"
            strokeWidth="1.5"
            fill="none"
          />
          <polygon
            points="11,6 16,8.75 16,14.25 11,17 6,14.25 6,8.75"
            fill="var(--accent)"
            fillOpacity="0.18"
          />
        </svg>
        <span className="font-mono text-[17px] font-semibold text-[var(--text-primary)]">
          TicketFlow
        </span>
        <span className="hidden sm:inline font-sans text-[13px] text-[var(--text-muted)] pl-2 border-l border-[var(--border)] ml-1">
          Sistema de chamados internos
        </span>
      </div>

      <span className="font-mono text-[12px] text-[var(--text-secondary)] bg-[var(--bg-elevated)] border border-[var(--border)] rounded-md px-2.5 py-1">
        {totalCount} chamado{totalCount !== 1 ? "s" : ""}
      </span>
    </header>
  );
}
