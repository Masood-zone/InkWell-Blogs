/** Mono uppercase status pill — e.g. category, FEATURED, PUBLISHED, DRAFT */
export function StatusBadge({
  children,
  tone = "primary",
}: {
  children: React.ReactNode;
  tone?: "primary" | "success" | "warning" | "muted";
}) {
  const tones = {
    primary:
      "bg-primary-tint text-on-primary-tint border-border",
    success: "bg-success/10 text-success border-success/30",
    warning: "bg-warning/10 text-warning border-warning/30",
    muted: "bg-surface-container text-muted border-border",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.4px] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Pulsing live indicator dot */
export function LiveDot({ className = "" }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Live"
      className={`relative flex h-2.5 w-2.5 ${className}`}
    >
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
    </span>
  );
}