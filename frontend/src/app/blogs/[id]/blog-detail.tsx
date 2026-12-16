"use client";

import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchBlog, fetchBlogs, toggleLike } from "@/api/blogs";
import { useSession } from "@/lib/auth-client";
import { LoadingState, ErrorState } from "@/components/states";
import { CommentsSection } from "@/components/comments-section";
import { StatusBadge } from "@/components/badge";
import { Avatar } from "@/components/avatar";
import { btn, Icon } from "@/components/button";
import { formatMonoDate, readingTime } from "@/lib/format";

function RelatedCard({
  blog,
}: {
  blog: {
    id: number;
    title: string;
    tags: { name: string }[];
    author: { name: string };
    createdAt: string;
    coverImage: string | null;
    content: string;
  };
}) {
  return (
    <Link
      href={`/blogs/${blog.id}`}
      className="group rounded-lg bg-surface-lowest border border-border overflow-hidden flex flex-col transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {blog.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={blog.coverImage}
          alt=""
          loading="lazy"
          className="w-full h-40 object-cover border-b border-border"
        />
      ) : (
        <div
          aria-hidden="true"
          className="w-full h-40 border-b border-border bg-surface-low flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[32px] text-border">
            article
          </span>
        </div>
      )}
      <div className="p-6 flex-1 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary">
            {blog.tags[0]?.name ?? "Dispatch"} · {readingTime(blog.content)} min
            read
          </span>
          <h3 className="font-serif text-xl font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {blog.title}
          </h3>
        </div>
        <span className="font-mono text-[11px] text-muted uppercase tracking-[0.4px] tabular-nums">
          {blog.author.name} · {formatMonoDate(blog.createdAt)}
        </span>
      </div>
    </Link>
  );
}

export function BlogDetail({ blogId }: { blogId: number }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  const blogQuery = useQuery({
    queryKey: ["blog", blogId],
    queryFn: () => fetchBlog(blogId),
    enabled: Number.isInteger(blogId) && blogId > 0,
  });

  const likeMutation = useMutation({
    mutationFn: () => toggleLike(blogId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["blog", blogId] });
      const previous = queryClient.getQueryData(["blog", blogId]);

      queryClient.setQueryData(["blog", blogId], (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        const blog = old as {
          likedByMe?: boolean;
          _count: { likes: number; comments: number };
        };
        const liked = !blog.likedByMe;
        return {
          ...blog,
          likedByMe: liked,
          _count: {
            ...blog._count,
            likes: blog._count.likes + (liked ? 1 : -1),
          },
        };
      });

      return { previous };
    },
    onError: (_err: Error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["blog", blogId], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["blog", blogId] });
    },
  });

  // Related dispatches: latest posts, excluding the current one
  const relatedQuery = useQuery({
    queryKey: ["blogs", { page: 1, limit: 4 }],
    queryFn: () => fetchBlogs({ page: 1, limit: 4 }),
  });

  if (blogQuery.isPending) return <LoadingState label="Loading dispatch…" />;
  if (blogQuery.isError)
    return (
      <ErrorState
        message={blogQuery.error.message}
        onRetry={() => blogQuery.refetch()}
      />
    );

  const blog = blogQuery.data;
  const isAuthor = session?.user?.id === blog.authorId;
  const minutes = readingTime(blog.content);
  const paragraphs = blog.content.split(/\n\s*\n/).filter((p) => p.trim());

  const related = (relatedQuery.data?.blogs ?? [])
    .filter((b) => b.id !== blog.id)
    .slice(0, 2);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 flex flex-col gap-8">
        {/* Back link + category */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#dispatches"
            className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-muted hover:text-primary transition-colors"
          >
            <Icon name="arrow_back" />
            Back to Dispatches
          </Link>

          <div className="flex items-center gap-3">
            <StatusBadge>{blog.tags[0]?.name ?? "Dispatch"}</StatusBadge>
            <span className="font-mono text-[11px] text-muted uppercase tracking-[0.4px] tabular-nums">
              {minutes} min read
            </span>
          </div>
        </div>

        {/* Header */}
        <header className="flex flex-col gap-5">
          <h1 className="font-serif text-[28px] lg:text-[40px] font-semibold leading-tight lg:leading-[46px] text-foreground text-balance">
            {blog.title}
          </h1>
          <p className="font-sans text-lg leading-7 text-muted text-pretty">
            {blog.shortDescription}
          </p>

          {/* Byline & actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-border">
            <div className="flex items-center gap-3.5">
              <Avatar
                name={blog.author.name}
                src={blog.author.image}
                size="lg"
              />
              <div className="flex flex-col">
                <span className="font-sans text-base font-semibold text-foreground">
                  {blog.author.name}
                </span>
                <span className="font-mono text-[11px] text-muted uppercase tracking-[0.4px] tabular-nums">
                  {blog.author.handle
                    ? `@${blog.author.handle} · `
                    : ""}
                  {formatMonoDate(blog.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => likeMutation.mutate()}
                disabled={likeMutation.isPending}
                aria-pressed={!!blog.likedByMe}
                aria-label={blog.likedByMe ? "Remove like" : "Like this post"}
                className={`${btn.icon} ${
                  blog.likedByMe
                    ? "bg-primary-tint text-primary border-primary"
                    : ""
                }`}
                style={
                  blog.likedByMe
                    ? { fontVariationSettings: '"FILL" 1' }
                    : undefined
                }
              >
                <Icon name="favorite" className="text-[20px]" />
              </button>
              <span className="font-mono text-[11px] text-muted tabular-nums">
                {blog._count.likes} likes
              </span>
              <span className="font-mono text-[11px] text-muted tabular-nums inline-flex items-center gap-1">
                <Icon name="mode_comment" className="text-[16px]" />
                {blog._count.comments}
              </span>
              <span className="font-mono text-[11px] text-muted tabular-nums inline-flex items-center gap-1">
                <Icon name="visibility" className="text-[16px]" />
                {blog.viewCount}
              </span>

              {isAuthor && (
                <Link
                  href={`/blogs/${blog.id}/edit`}
                  className={`${btn.secondarySm} ml-2`}
                >
                  <Icon name="edit" className="text-[18px]" />
                  Edit
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Hero media */}
        {blog.coverImage && (
          <figure className="flex flex-col gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={blog.coverImage}
              alt=""
              className="w-full h-64 sm:h-96 object-cover rounded-lg border border-border"
            />
          </figure>
        )}

        {/* Reading column */}
        <div className="max-w-prose mx-auto w-full flex flex-col gap-6 font-sans text-lg leading-7 text-foreground">
          {paragraphs.map((paragraph, i) => (
            <p key={i} className="text-pretty whitespace-pre-wrap">
              {paragraph}
            </p>
          ))}
        </div>

        {/* Author bio card */}
        <section className="max-w-prose mx-auto w-full rounded-lg bg-surface-lowest border border-border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Avatar
              name={blog.author.name}
              src={blog.author.image}
              size="lg"
            />
            <div className="flex flex-col gap-1">
              <span className="font-serif text-lg font-semibold text-foreground">
                {blog.author.name}
              </span>
              <p className="font-sans text-sm text-muted text-pretty">
                {blog.author.bio ??
                  (blog.author.handle
                    ? `Writes on Signal & Ledger as @${blog.author.handle}.`
                    : "Writes on Signal & Ledger.")}
              </p>
            </div>
          </div>
          {isAuthor && (
            <Link href="/profile" className={`${btn.secondarySm} shrink-0`}>
              View Profile
            </Link>
          )}
        </section>

        <CommentsSection blogId={blogId} />
      </div>

      {/* Related dispatches */}
      {related.length > 0 && (
        <section className="border-t border-border bg-surface-low">
          <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Related Dispatches
              </h2>
              <Link
                href="/#dispatches"
                className="font-sans text-sm font-semibold text-primary hover:underline"
              >
                All dispatches
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {related.map((relatedBlog) => (
                <RelatedCard key={relatedBlog.id} blog={relatedBlog} />
              ))}
            </div>
          </div>
        </section>
      )}
    </motion.article>
  );
}