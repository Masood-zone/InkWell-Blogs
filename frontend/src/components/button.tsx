import type React from "react";

/**
 * Signal & Ledger button styles.
 * Use the class strings directly on <Link>/<a> elements; use <Button> for actions.
 */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-sans text-sm font-semibold transition-colors duration-150 ease-out hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none",
  primarySm:
    "inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-sans text-sm font-semibold transition-colors duration-150 ease-out hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-surface-lowest text-foreground border border-border px-6 py-3 font-sans text-sm font-semibold transition-colors duration-150 ease-out hover:bg-surface-low hover:border-outline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none",
  secondarySm:
    "inline-flex items-center justify-center gap-2 rounded-full bg-surface-lowest text-foreground border border-border px-4 py-2 font-sans text-sm font-semibold transition-colors duration-150 ease-out hover:bg-surface-low hover:border-outline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-full bg-surface-lowest text-danger border border-border px-6 py-3 font-sans text-sm font-semibold transition-colors duration-150 ease-out hover:bg-danger-container hover:border-danger focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:opacity-50 disabled:pointer-events-none",
  icon: "inline-flex items-center justify-center w-10 h-10 rounded-full border border-border bg-surface-lowest text-muted transition-colors duration-150 ease-out hover:bg-primary-tint hover:text-primary hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50",
} as const;

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof btn;
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return <button className={`${btn[variant]} ${className}`} {...props} />;
}

/** Material Symbols icon helper */
export function Icon({
  name,
  className = "text-[18px]",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}