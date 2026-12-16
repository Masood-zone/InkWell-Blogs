"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { createBlog } from "@/api/blogs";
import { blogFormSchema } from "@/schemas/blog";
import { RequireAuth } from "@/components/require-auth";
import { EditorTabs, PreviewPanel } from "@/components/editor-tabs";
import { ImageUpload } from "@/components/image-upload";
import { btn, Icon } from "@/components/button";
import { readingTime } from "@/lib/format";

function parseTags(tags: string | undefined) {
  return tags
    ? tags.split(",").map((t) => t.trim()).filter(Boolean)
    : undefined;
}

function WriteForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    coverImage: "",
    content: "",
    tags: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: createBlog,
    onSuccess: (blog) => {
      router.push(`/blogs/${blog.id}`);
    },
    onError: (err: Error) => setServerError(err.message),
  });

  function update(field: keyof typeof form) {
    return (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent, published: boolean) {
    e.preventDefault();
    setServerError(null);

    const parsed = blogFormSchema.safeParse(form);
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
    mutation.mutate({
      title: parsed.data.title,
      shortDescription: parsed.data.shortDescription,
      content: parsed.data.content,
      published,
      coverImage: parsed.data.coverImage || undefined,
      tags: parseTags(parsed.data.tags),
    });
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
          onSubmit={(e) => handleSubmit(e, true)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
        {/* Editor column */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary">
              New dispatch
            </span>
            <h1 className="font-serif text-[28px] lg:text-[40px] font-semibold leading-tight text-foreground">
              Write a post
            </h1>
            <p className="font-sans text-[15px] text-muted">
              Share your story with the community. Drafts stay private until
              you publish.
            </p>
          </div>

          <EditorTabs
            write={
              <>
                <input
                  value={form.title}
                  onChange={update("title")}
                  placeholder="Article headline..."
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
                  placeholder="Add a concise deck or subtitle for the dispatch..."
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
                  placeholder="Write your dispatch. Separate paragraphs with a blank line..."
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

        {/* Publishing settings */}
        <aside className="lg:col-span-4 rounded-lg bg-surface-lowest border border-border p-6 flex flex-col gap-5">
          <h2 className="font-serif text-xl font-semibold text-foreground border-b border-border pb-3">
            Publishing settings
          </h2>

          <ImageUpload
            label="Cover image"
            purpose="blogCover"
            value={form.coverImage}
            onChange={(url) => setForm((prev) => ({ ...prev, coverImage: url }))}
            hint="Upload a 16:9 editorial cover, or paste a link below."
          />
          <div className="flex flex-col gap-1.5 -mt-2">
            <label
              htmlFor="cover-url"
              className="font-sans text-xs font-semibold text-foreground"
            >
              Or paste an image URL
            </label>
            <input
              id="cover-url"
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

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tags-input"
              className="font-sans text-xs font-semibold text-foreground"
            >
              Tags (comma separated)
            </label>
            <input
              id="tags-input"
              value={form.tags}
              onChange={update("tags")}
              placeholder="tech, prisma, tidb"
              className="w-full rounded border border-border bg-surface-lowest px-3.5 py-2.5 font-sans text-[15px] text-foreground placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary-tint focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
              Est. read time
            </span>
            <span className="font-mono text-[11px] text-foreground tabular-nums">
              {readingTime(form.content)} min read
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
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              disabled={mutation.isPending}
              className={`${btn.primary} w-full`}
            >
              <Icon name="publish" />
              {mutation.isPending ? "Publishing…" : "Publish Post"}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={(e) => handleSubmit(e, false)}
              disabled={mutation.isPending}
              className={`${btn.secondary} w-full`}
            >
              <Icon name="save" />
              Save Draft
            </motion.button>
          </div>
        </aside>
        </form>
      </motion.div>
    </div>
  );
}

export default function WritePage() {
  return (
    <RequireAuth>
      <WriteForm />
    </RequireAuth>
  );
}