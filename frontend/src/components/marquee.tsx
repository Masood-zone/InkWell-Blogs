/**
 * Animated topic strip. The list is rendered twice so the
 * translateX(-50%) marquee loops seamlessly.
 */
export function TopicMarquee({ topics }: { topics: string[] }) {
  if (topics.length === 0) return null;

  const items = [...topics, ...topics];

  return (
    <section
      aria-label="Coverage beats"
      className="border-b border-border bg-surface-low py-4 overflow-hidden"
    >
      <div className="animate-marquee flex w-max items-center gap-4">
        {items.map((topic, i) => (
          <span
            key={`${topic}-${i}`}
            className="rounded-full bg-surface-lowest border border-border px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-foreground whitespace-nowrap"
          >
            {topic}
          </span>
        ))}
      </div>
    </section>
  );
}