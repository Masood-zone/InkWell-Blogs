"use client";

import { btn, Icon } from "./button";

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-3 mt-10"
    >
      <button
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={btn.secondarySm}
        aria-label="Previous page"
      >
        <Icon name="arrow_back" className="text-[18px]" />
        Previous
      </button>
      <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted tabular-nums px-2">
        Page {page} of {totalPages}
      </span>
      <button
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className={btn.secondarySm}
        aria-label="Next page"
      >
        Next
        <Icon name="arrow_forward" className="text-[18px]" />
      </button>
    </nav>
  );
}