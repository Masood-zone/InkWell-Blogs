"use client";

import { motion } from "framer-motion";
import { btn } from "./button";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center py-20 gap-3"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="h-8 w-8 rounded-full border-2 border-border border-t-primary"
      />
      <p className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
        {label}
      </p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-20 gap-3 text-center"
    >
      <span
        aria-hidden="true"
        className="material-symbols-outlined text-[32px] text-danger"
      >
        error
      </span>
      <p className="font-sans text-sm font-semibold text-danger">
        Something went wrong
      </p>
      <p className="font-sans text-sm text-muted max-w-md">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className={`mt-2 ${btn.secondarySm}`}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-2 text-center">
      <span
        aria-hidden="true"
        className="material-symbols-outlined text-[32px] text-border"
      >
        inbox
      </span>
      <p className="font-serif text-lg font-semibold text-foreground">
        {title}
      </p>
      {hint && <p className="font-sans text-sm text-muted">{hint}</p>}
    </div>
  );
}