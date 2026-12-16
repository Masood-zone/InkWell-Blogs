"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import Link from "next/link";
import { fetchBlogs, deleteBlog } from "@/api/blogs";
import { useSession } from "@/lib/auth-client";
import { useAuthStore } from "@/stores/auth-store";
import { LoadingState, ErrorState, EmptyState } from "@/components/states";
import { RequireAuth } from "@/components/require-auth";
import { StatusBadge } from "@/components/badge";
import { btn, Icon } from "@/components/button";
import { inputClass } from "@/components/form-field";
import { formatMonoDate } from "@/lib/format";

type StatusTab = "published" | "draft";

function MyBlogsContent() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = useAuthStore((s) => s.user);
  const userId = session?.user?.id ?? user?.id;

  const [tab, setTab] = useState<StatusTab>("published");
  const [search, setSearch] = useState("");

  const blogsQuery = useQuery({
    queryKey: ["my-blogs", userId],
    queryFn: () => fetchBlogs({ authorId: userId, limit: 50, status: "all" }),
    enabled: !!userId,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteBlog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-blogs", userId] });
    },
  });

  const allBlogs = blogsQuery.data?.blogs ?? [];
  const published = allBlogs.filter((b) => b.published);
  const drafts = allBlogs.filter((b) => !b.published);
  const active = tab === "published" ? published : drafts;
  const filtered = search.trim()
    ? active.filter((b) =>
        b.title.toLowerCase().includes(search.trim().toLowerCase())
      )
    : active;

  const tabClass = (isActive: boolean) =>
    `rounded-full px-4 py-1.5 font-sans text-sm font-semibold transition-colors duration-150 ${
      isActive
        ? "bg-surface-lowest text-primary shadow-sm"
        : "text-muted hover:text-foreground"
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 flex flex-col gap-8">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-reveal">
        <div>
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary">
            Editorial workbench
          </span>
          <h1 className="font-serif text-[28px] lg:text-[40px] font-semibold leading-tight text-foreground mt-1">
            My Posts
          </h1>
          <p className="font-sans text-[15px] text-muted mt-1">
            Manage your published dispatches, active drafts, and readership
            performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex items-center">
            <Icon
              name="search"
              className="text-[18px] text-muted absolute left-3.5 pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your posts..."
              aria-label="Search your posts"
              className={`${inputClass} !rounded-full !pl-10 w-64`}
            />
          </div>

          <div
            role="tablist"
            aria-label="Post status"
            className="inline-flex items-center gap-1 rounded-full bg-surface-container p-1 border border-border"
          >
            <button
              role="tab"
              aria-selected={tab === "published"}
              onClick={() => setTab("published")}
              className={tabClass(tab === "published")}
            >
              Published ({published.length})
            </button>
            <button
              role="tab"
              aria-selected={tab === "draft"}
              onClick={() => setTab("draft")}
              className={tabClass(tab === "draft")}
            >
              Drafts ({drafts.length})
            </button>
          </div>

          <Link href="/write" className={btn.primarySm}>
            <Icon name="edit_square" />
            New Post
          </Link>
        </div>
      </div>

      {/* Posts */}
      {blogsQuery.isPending && <LoadingState label="Loading your posts…" />}
      {blogsQuery.isError && (
        <ErrorState
          message={blogsQuery.error.message}
          onRetry={() => blogsQuery.refetch()}
        />
      )}

      {blogsQuery.data && filtered.length === 0 && (
        <EmptyState
          title={
            search
              ? "No posts match your search"
              : tab === "published"
                ? "You haven't published anything yet"
                : "No drafts right now"
          }
          hint={
            search
              ? "Try a different search term."
              : "Click 'New Post' to write your first dispatch."
          }
        />
      )}

      {blogsQuery.data && filtered.length > 0 && (
        <section className="flex flex-col gap-4">
          {filtered.map((blog, i) => (
            <motion.article
              key={blog.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.42,
                delay: Math.min(i * 0.05, 0.3),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="rounded-lg bg-surface-lowest border border-border p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary transition-colors duration-150"
            >
              <div className="flex flex-col gap-2 max-w-2xl min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge tone={blog.published ? "success" : "warning"}>
                    {blog.published ? "Published" : "Draft"}
                  </StatusBadge>
                  <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
                    {blog.tags[0]?.name ?? "Dispatch"} ·{" "}
                    {formatMonoDate(blog.createdAt)}
                  </span>
                </div>
                <Link
                  href={`/blogs/${blog.id}`}
                  className="font-serif text-xl font-semibold text-foreground hover:text-primary transition-colors line-clamp-2"
                >
                  {blog.title}
                </Link>
                <p className="font-sans text-[15px] leading-6 text-muted text-pretty line-clamp-2">
                  {blog.shortDescription}
                </p>
              </div>

              <div className="flex items-center gap-6 shrink-0">
                <div className="flex flex-col items-end">
                  <span className="font-serif text-lg font-semibold text-foreground tabular-nums">
                    {blog.viewCount.toLocaleString()}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
                    Reads
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/blogs/${blog.id}/edit`}
                    className={btn.secondarySm}
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    aria-label={`Delete "${blog.title}"`}
                    onClick={() => {
                      if (
                        confirm(
                          `Delete "${blog.title}" permanently? This cannot be undone.`
                        )
                      ) {
                        deleteMutation.mutate(blog.id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border text-muted hover:text-danger hover:border-danger transition-colors duration-150 disabled:opacity-50"
                  >
                    <Icon name="delete" className="text-[18px]" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </section>
      )}
    </div>
  );
}

export default function MyBlogsPage() {
  return (
    <RequireAuth>
      <MyBlogsContent />
    </RequireAuth>
  );
}