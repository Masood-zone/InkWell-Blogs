export const inputClass =
  "w-full rounded border border-border bg-surface-lowest px-3.5 py-2.5 font-sans text-[15px] text-foreground placeholder:text-muted transition-colors focus:border-primary focus:ring-2 focus:ring-primary-tint focus:outline-none";

export const iconInputClass = `${inputClass} pl-10`;

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1.5">
      <span className="font-sans text-xs font-semibold text-foreground">
        {label}
      </span>
      {children}
      {hint && !error && (
        <span className="font-sans text-xs text-muted">{hint}</span>
      )}
      {error && (
        <span role="alert" className="font-sans text-xs text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

/** Input with a leading Material Symbols icon */
export function IconField({
  label,
  icon,
  error,
  hint,
  children,
}: {
  label: string;
  icon: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="material-symbols-outlined text-[18px] text-muted absolute left-3.5 pointer-events-none"
        >
          {icon}
        </span>
        {children}
      </div>
    </Field>
  );
}