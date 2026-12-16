"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Blog } from "@/types/blog";
import { formatMonoDate, readingTime } from "@/lib/format";
import { Icon } from "./button";

/** Placeholder cover for posts without an image */
function CoverPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-44 border-b border-border bg-surface-low flex items-center justify-center"
    >
      <span className="material-symbols-outlined text-[40px] text-border">
        article
      </span>
    </div>
  );
}

export function BlogCard({
  blog,
  index = 0,
}: {
  blog: Blog;
  index?: number;
}) {
  const category = blog.tags[0]?.name ?? "Dispatch";
  const minutes = readingTime(blog.content);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.06, 0.4),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="h-full"
    >
      <Link
        href={`/blogs/${blog.id}`}
        className="group rounded-lg bg-surface-lowest border border-border overflow-hidden flex flex-col h-full transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {blog.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={blog.coverImage}
            alt=""
            loading="lazy"
            className="w-full h-44 object-cover border-b border-border"
          />
        ) : (
          <CoverPlaceholder />
        )}

        <div className="p-6 flex-1 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary truncate">
                {category}
              </span>
              <span className="font-mono text-[11px] text-muted tabular-nums shrink-0">
                {minutes} min read
              </span>
            </div>
            <h3 className="font-serif text-xl font-semibold text-foreground group-hover:text-primary transition-colors duration-150 line-clamp-2 text-balance">
              {blog.title}
            </h3>
            <p className="font-sans text-[15px] leading-6 text-muted text-pretty line-clamp-2">
              {blog.shortDescription}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
            <span className="font-sans text-xs font-semibold text-foreground truncate">
              {blog.author.name}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted tabular-nums">
                <Icon name="favorite" className="text-[14px]" />
                {blog._count.likes}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted tabular-nums">
                <Icon name="mode_comment" className="text-[14px]" />
                {blog._count.comments}
              </span>
              <span className="font-mono text-[11px] text-muted tabular-nums">
                {formatMonoDate(blog.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}