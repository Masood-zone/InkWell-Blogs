import { initials } from "@/lib/format";

const SIZES = {
  sm: "w-7 h-7 text-[10px]",
  md: "w-9 h-9 text-xs",
  lg: "w-11 h-11 text-sm",
  xl: "w-20 h-20 text-xl",
} as const;

export function Avatar({
  name,
  src,
  size = "md",
  className = "",
}: {
  name: string;
  src?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        className={`${SIZES[size]} rounded-full object-cover border border-border shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={`${SIZES[size]} inline-flex items-center justify-center rounded-full bg-primary-tint text-on-primary-tint font-sans font-semibold border border-border shrink-0 ${className}`}
    >
      {initials(name)}
    </span>
  );
}