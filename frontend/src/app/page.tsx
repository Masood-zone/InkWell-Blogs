"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { fetchBlog, fetchBlogs } from "@/api/blogs";
import { fetchTags } from "@/api/tags";
import { useUiStore } from "@/stores/ui-store";
import { BlogCard } from "@/components/blog-card";
import { Pagination } from "@/components/pagination";
import { TopicMarquee } from "@/components/marquee";
import { LiveDot } from "@/components/badge";
import { Avatar } from "@/components/avatar";
import { btn, Icon } from "@/components/button";
import { inputClass } from "@/components/form-field";
import {
  LoadingState,
  ErrorState,
  EmptyState,
} from "@/components/states";
import { formatMonoDate, readingTime } from "@/lib/format";

function HeroLeadCard({ blogId }: { blogId: number }) {
  const blogQuery = useQuery({
    queryKey: ["blog", blogId],
    queryFn: () => fetchBlog(blogId),
    staleTime: 60_000,
  });

  const blog = blogQuery.data;

  return (
    <article className="rounded-lg bg-surface-lowest border border-border shadow-ambient overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 bg-surface-low border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-border shrink-0" />
          <span className="w-2.5 h-2.5 rounded-full bg-border shrink-0" />
          <span className="w-2.5 h-2.5 rounded-full bg-border shrink-0" />
          <span className="font-mono text-[11px] text-muted ml-2 truncate">
            signal-ledger.app/blogs/{blogId}
          </span>
        </div>
        <span className="inline-flex items-center rounded-full bg-primary-tint text-on-primary-tint border border-border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.4px] shrink-0">
          Featured
        </span>
      </div>

      {blogQuery.isPending || !blog ? (
        <div className="p-6">
          <div className="w-full h-52 rounded-md bg-surface-low animate-pulse" />
          <div className="mt-4 h-6 w-3/4 rounded bg-surface-low animate-pulse" />
          <div className="mt-2 h-4 w-full rounded bg-surface-low animate-pulse" />
        </div>
      ) : (
        <div className="p-6 flex flex-col gap-4">
          {blog.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={blog.coverImage}
              alt=""
              className="w-full h-52 object-cover rounded-md border border-border"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-full h-52 rounded-md border border-border bg-surface-low flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[40px] text-border">
                article
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary truncate">
              {blog.tags[0]?.name ?? "Dispatch"}
            </span>
            <span className="font-mono text-[11px] text-muted tabular-nums shrink-0">
              {readingTime(blog.content)} min read
            </span>
          </div>

          <Link
            href={`/blogs/${blog.id}`}
            className="font-serif text-2xl font-semibold text-foreground hover:text-primary transition-colors text-balance"
          >
            {blog.title}
          </Link>

          <p className="font-sans text-[15px] leading-6 text-muted text-pretty line-clamp-2">
            {blog.shortDescription}
          </p>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                name={blog.author.name}
                src={blog.author.image}
                size="sm"
              />
              <span className="font-sans text-xs font-semibold text-foreground truncate">
                {blog.author.name}
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted tabular-nums shrink-0">
              {formatMonoDate(blog.createdAt)}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}

function HomeContent() {
  const searchParams = useSearchParams();
  const [todayLabel, setTodayLabel] = useState("");

  // Avoid new Date() during prerender (Next 16 Cache Components)
  useEffect(() => {
    setTodayLabel(formatMonoDate(new Date()));
  }, []);
  const { search, activeTag, page, setSearch, setActiveTag, setPage } =
    useUiStore();
  const [searchInput, setSearchInput] = useState(search);

  // Sync tag from URL (?tag=...)
  const urlTag = searchParams.get("tag");
  useEffect(() => {
    if (urlTag !== activeTag) setActiveTag(urlTag);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlTag]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) setSearch(searchInput);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, search, setSearch]);

  const blogsQuery = useQuery({
    queryKey: ["blogs", { page, search, activeTag }],
    queryFn: () =>
      fetchBlogs({
        page,
        limit: 9,
        search: search || undefined,
        tag: activeTag ?? undefined,
      }),
  });

  const tagsQuery = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  });

  // Latest published post for the hero (independent of filters)
  const leadQuery = useQuery({
    queryKey: ["blogs", { page: 1, limit: 1 }],
    queryFn: () => fetchBlogs({ page: 1, limit: 1 }),
  });
  const leadBlog = leadQuery.data?.blogs[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col items-start gap-6 animate-reveal">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-primary-tint border border-border px-3.5 py-1.5">
              <LiveDot />
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-on-primary-tint">
                Live dispatches · {todayLabel}
              </span>
            </div>

            <h1 className="font-serif text-[32px] lg:text-[56px] font-semibold leading-[1.1] lg:leading-[62px] lg:tracking-[-1.2px] text-foreground text-balance">
              Fresh <span className="text-primary">dispatches</span>, reported
              with clarity
            </h1>

            <p className="font-sans text-lg leading-7 text-muted max-w-prose text-pretty">
              Community writing on tech, markets, and the ideas shaping modern
              software. Read the latest, join the conversation, and publish
              your own stories.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {leadBlog ? (
                <Link href={`/blogs/${leadBlog.id}`} className={btn.primary}>
                  Read Today&apos;s Lead
                  <Icon name="arrow_forward" />
                </Link>
              ) : (
                <a href="#dispatches" className={btn.primary}>
                  Browse Dispatches
                  <Icon name="arrow_forward" />
                </a>
              )}
              <Link href="/write" className={btn.secondary}>
                Start Writing
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 animate-reveal" style={{ animationDelay: "120ms" }}>
            {leadBlog ? (
              <HeroLeadCard blogId={leadBlog.id} />
            ) : (
              <div className="rounded-lg bg-surface-lowest border border-border shadow-ambient p-6">
                <div className="w-full h-52 rounded-md bg-surface-low animate-pulse" />
                <div className="mt-4 h-6 w-3/4 rounded bg-surface-low animate-pulse" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Topic marquee */}
      <TopicMarquee
        topics={
          tagsQuery.data?.map((tag) => tag.name) ?? [
            "Technology",
            "Markets",
            "Startups",
            "Engineering",
          ]
        }
      />

      {/* Latest dispatches + filters */}
      <section id="dispatches" className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary">
              Latest dispatches
            </span>
            <h2 className="font-serif text-[28px] lg:text-[40px] font-semibold leading-tight lg:leading-[46px] text-foreground mt-1 text-balance">
              Today&apos;s community coverage
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter articles by topic">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={`rounded-full px-4 py-1.5 font-sans text-xs font-semibold transition-colors duration-150 ${
                activeTag === null
                  ? "bg-primary text-on-primary"
                  : "bg-surface-lowest border border-border text-muted hover:text-foreground"
              }`}
            >
              All
            </button>
            {tagsQuery.data?.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => setActiveTag(tag.slug)}
                className={`rounded-full px-4 py-1.5 font-sans text-xs font-semibold transition-colors duration-150 ${
                  activeTag === tag.slug
                    ? "bg-primary text-on-primary"
                    : "bg-surface-lowest border border-border text-muted hover:text-foreground"
                }`}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search dispatches…"
            aria-label="Search dispatches"
            className={`${inputClass} max-w-md`}
          />
        </div>

        {blogsQuery.isPending && <LoadingState label="Fetching dispatches…" />}
        {blogsQuery.isError && (
          <ErrorState
            message={blogsQuery.error.message}
            onRetry={() => blogsQuery.refetch()}
          />
        )}

        {blogsQuery.data && blogsQuery.data.blogs.length === 0 && (
          <EmptyState
            title="No dispatches found"
            hint={
              search || activeTag
                ? "Try a different search or topic."
                : "Be the first to write something!"
            }
          />
        )}

        {blogsQuery.data && blogsQuery.data.blogs.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {blogsQuery.data.blogs.map((blog, i) => (
                <BlogCard key={blog.id} blog={blog} index={i} />
              ))}
            </div>
            <Pagination
              page={blogsQuery.data.pagination.page}
              totalPages={blogsQuery.data.pagination.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <HomeContent />
    </Suspense>
  );
}