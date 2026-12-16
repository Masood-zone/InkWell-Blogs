"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchBlog, updateBlog, deleteBlog } from "@/api/blogs";
import { useSession } from "@/lib/auth-client";
import { blogFormSchema } from "@/schemas/blog";
import { RequireAuth } from "@/components/require-auth";
import { EditorTabs, PreviewPanel } from "@/components/editor-tabs";
import { ImageUpload } from "@/components/image-upload";
import { LoadingState, ErrorState } from "@/components/states";
import { StatusBadge } from "@/components/badge";
import { btn, Icon } from "@/components/button";
import { formatDate, readingTime } from "@/lib/format";

function EditForm({ blogId }: { blogId: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  const blogQuery = useQuery({
    queryKey: ["blog", blogId],
    queryFn: () => fetchBlog(blogId),
  });

  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    coverImage: "",
    content: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (blogQuery.data && !initialized) {
      setForm({
        title: blogQuery.data.title,
        shortDescription: blogQuery.data.shortDescription,
        coverImage: blogQuery.data.coverImage ?? "",
        content: blogQuery.data.content,
      });
      setInitialized(true);
    }
  }, [blogQuery.data, initialized]);

  const updateMutation = useMutation({
    mutationFn: (data: Parameters<typeof updateBlog>[1]) =>
      updateBlog(blogId, data),
    onSuccess: (blog) => {
      queryClient.invalidateQueries({ queryKey: ["blog", blogId] });
      router.push(`/blogs/${blog.id}`);
    },
    onError: (err: Error) => setServerError(err.message),
  });

  const statusMutation = useMutation({
    mutationFn: (published: boolean) => updateBlog(blogId, { published }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog", blogId] });
      blogQuery.refetch();
    },
    onError: (err: Error) => setServerError(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteBlog(blogId),
    onSuccess: () => router.push("/my-blogs"),
    onError: (err: Error) => setServerError(err.message),
  });

  function update(field: keyof typeof form) {
    return (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const parsed = blogFormSchema.safeParse({ ...form, tags: undefined });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    updateMutation.mutate({
      title: parsed.data.title,
      shortDescription: parsed.data.shortDescription,
      content: parsed.data.content,
      coverImage: parsed.data.coverImage || undefined,
    });
  }

  function handleDelete() {
    if (confirm("Delete this post permanently? This cannot be undone.")) {
      deleteMutation.mutate();
    }
  }

  if (blogQuery.isPending || !initialized)
    return <LoadingState label="Loading dispatch…" />;
  if (blogQuery.isError)
    return <ErrorState message={blogQuery.error.message} />;

  const blog = blogQuery.data;
  const isAuthor = session?.user?.id === blog.authorId;
  if (!isAuthor) {
    return <ErrorState message="You can only edit your own posts." />;
  }

  const inputBase =
    "w-full bg-transparent px-0 py-1 font-sans text-foreground placeholder:text-muted focus:ring-0 focus:outline-none";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      >
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Editor column */}
          <section className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary">
                Edit dispatch
              </span>
              <h1 className="font-serif text-[28px] lg:text-[40px] font-semibold leading-tight text-foreground">
                Edit post
              </h1>
            </div>

            <EditorTabs
              write={
                <>
                  <input
                    value={form.title}
                    onChange={update("title")}
                    aria-label="Article headline"
                    aria-invalid={!!errors.title}
                    className={`${inputBase} border-0 border-b border-border py-3 font-serif text-[30px] font-semibold leading-9 focus:border-primary`}
                  />
                  {errors.title && (
                    <span role="alert" className="font-sans text-xs text-danger -mt-3">
                      {errors.title}
                    </span>
                  )}
                  <input
                    value={form.shortDescription}
                    onChange={update("shortDescription")}
                    aria-label="Article subtitle"
                    aria-invalid={!!errors.shortDescription}
                    className={`${inputBase} text-lg leading-7 text-muted`}
                  />
                  {errors.shortDescription && (
                    <span role="alert" className="font-sans text-xs text-danger -mt-3">
                      {errors.shortDescription}
                    </span>
                  )}
                  <textarea
                    value={form.content}
                    onChange={update("content")}
                    rows={16}
                    aria-label="Article body"
                    aria-invalid={!!errors.content}
                    className="w-full rounded bg-surface-low border border-border p-4 font-sans text-[15px] leading-6 text-foreground placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary-tint focus:outline-none resize-y"
                  />
                  {errors.content && (
                    <span role="alert" className="font-sans text-xs text-danger -mt-3">
                      {errors.content}
                    </span>
                  )}
                </>
              }
              preview={
                <PreviewPanel
                  title={form.title}
                  shortDescription={form.shortDescription}
                  content={form.content}
                />
              }
            />
          </section>

          {/* Article settings */}
          <aside className="lg:col-span-4 rounded-lg bg-surface-lowest border border-border p-6 flex flex-col gap-5">
            <h2 className="font-serif text-xl font-semibold text-foreground border-b border-border pb-3">
              Article settings
            </h2>

            <ImageUpload
              label="Cover image"
              purpose="blogCover"
              value={form.coverImage}
              onChange={(url) =>
                setForm((prev) => ({ ...prev, coverImage: url }))
              }
              hint="Upload a 16:9 editorial cover, or paste a link below."
            />
            <div className="flex flex-col gap-1.5 -mt-2">
              <label
                htmlFor="edit-cover-url"
                className="font-sans text-xs font-semibold text-foreground"
              >
                Or paste an image URL
              </label>
              <input
                id="edit-cover-url"
                type="url"
                value={form.coverImage}
                onChange={update("coverImage")}
                placeholder="https://images.example.com/cover.jpg"
                className="w-full rounded border border-border bg-surface-lowest px-3.5 py-2.5 font-mono text-[13px] text-foreground placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary-tint focus:outline-none"
              />
              {errors.coverImage && (
                <span role="alert" className="font-sans text-xs text-danger">
                  {errors.coverImage}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="font-sans text-xs font-semibold text-foreground">
                Status
              </span>
              <StatusBadge tone={blog.published ? "success" : "warning"}>
                {blog.published ? "Published" : "Draft"}
              </StatusBadge>
            </div>

            {blog.tags.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-sans text-xs font-semibold text-foreground">
                  Tags
                </span>
                <div className="flex flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="rounded-full bg-surface-low border border-border px-3 py-0.5 font-mono text-[11px] uppercase tracking-[0.4px] text-muted"
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
                Revision
              </span>
              <span className="font-mono text-[11px] text-foreground tabular-nums">
                {formatDate(blog.updatedAt)} · {readingTime(blog.content)} MIN
              </span>
            </div>

            {serverError && (
              <p role="alert" className="font-sans text-sm text-danger">
                {serverError}
              </p>
            )}

            <div className="flex flex-col gap-2.5 pt-1">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={updateMutation.isPending}
                className={`${btn.primary} w-full`}
              >
                <Icon name="check" />
                {updateMutation.isPending ? "Saving…" : "Update Article"}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                disabled={statusMutation.isPending}
                onClick={() =>
                  statusMutation.mutate(!blog.published)
                }
                className={`${btn.secondary} w-full`}
              >
                <Icon name={blog.published ? "unpublished" : "publish"} />
                {blog.published
                  ? "Unpublish & Move to Drafts"
                  : "Publish Post"}
              </motion.button>
            </div>

            {/* Danger zone */}
            <div className="pt-4 border-t border-border flex flex-col gap-2">
              <span className="font-sans text-xs font-semibold text-danger">
                Danger zone
              </span>
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className={`${btn.danger} w-full`}
              >
                <Icon name="delete" />
                {deleteMutation.isPending ? "Deleting…" : "Delete Post"}
              </motion.button>
            </div>
          </aside>
        </form>
      </motion.div>
    </div>
  );
}

export function EditBlog({ blogId }: { blogId: number }) {
  return (
    <RequireAuth>
      <EditForm blogId={blogId} />
    </RequireAuth>
  );
}