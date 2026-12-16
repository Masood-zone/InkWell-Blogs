"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchMyProfile, updateProfile } from "@/api/users";
import { fetchBlogs } from "@/api/blogs";
import { RequireAuth } from "@/components/require-auth";
import { LoadingState, ErrorState } from "@/components/states";
import { StatusBadge } from "@/components/badge";
import { Avatar } from "@/components/avatar";
import { Field, inputClass, IconField } from "@/components/form-field";
import { ImageUpload } from "@/components/image-upload";
import { btn, Icon } from "@/components/button";
import { formatMonoDate, compactNumber, readingTime } from "@/lib/format";

const handleSchema = /^[a-z0-9_]{3,30}$/;

function ProfileContent() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: "",
    handle: "",
    bio: "",
    image: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["my-profile"],
    queryFn: fetchMyProfile,
  });

  const [initialized, setInitialized] = useState(false);
  useEffect(() => {
    if (profileQuery.data && !initialized) {
      setForm({
        name: profileQuery.data.name,
        handle: profileQuery.data.handle ?? "",
        bio: profileQuery.data.bio ?? "",
        image: profileQuery.data.image ?? "",
      });
      setInitialized(true);
    }
  }, [profileQuery.data, initialized]);

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-profile"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const blogsQuery = useQuery({
    queryKey: ["profile-blogs", profileQuery.data?.id],
    queryFn: () =>
      fetchBlogs({
        authorId: profileQuery.data!.id,
        limit: 3,
        status: "all",
      }),
    enabled: !!profileQuery.data?.id,
  });

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setSaved(false);
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    mutation.reset();
    setErrors({});

    const nextErrors: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length > 100) {
      nextErrors.name = "Name must be 1-100 characters";
    }
    if (form.handle && !handleSchema.test(form.handle)) {
      nextErrors.handle =
        "3-30 characters: lowercase letters, numbers, underscores";
    }
    if (form.bio.length > 500) {
      nextErrors.bio = "Bio must be 500 characters or fewer";
    }
    if (form.image && !/^https?:\/\//.test(form.image)) {
      nextErrors.image = "Image must be a valid URL";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    mutation.mutate({
      name: form.name.trim(),
      handle: form.handle || undefined,
      bio: form.bio,
      image: form.image || undefined,
    });
  }

  if (profileQuery.isPending || !initialized)
    return <LoadingState label="Loading profile…" />;
  if (profileQuery.isError)
    return (
      <ErrorState
        message={profileQuery.error.message}
        onRetry={() => profileQuery.refetch()}
      />
    );

  const profile = profileQuery.data;
  const stats = profile.stats;
  const recentBlogs = blogsQuery.data?.blogs ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 flex flex-col gap-10">
      {/* Identity banner */}
      <section className="rounded-lg bg-surface-lowest border border-border p-6 sm:p-8 animate-reveal">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <Avatar
              name={profile.name}
              src={form.image || profile.image}
              size="xl"
            />

            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-[30px] font-semibold leading-9 text-foreground">
                  {profile.name}
                </h1>
                <StatusBadge>{profile.role}</StatusBadge>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
                {profile.handle ? `@${profile.handle}` : "@set-a-handle"} ·
                Member since {formatMonoDate(profile.createdAt)}
              </p>
              <p className="font-sans text-[15px] leading-6 text-muted max-w-prose text-pretty">
                {profile.bio ?? "No bio yet — tell readers who you are."}
              </p>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-6 border-t md:border-t-0 md:border-l border-border pt-5 md:pt-0 md:pl-8 shrink-0">
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-semibold text-foreground tabular-nums">
                {stats.published}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
                Published
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-semibold text-foreground tabular-nums">
                {compactNumber(stats.likesReceived)}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
                Likes
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-semibold text-foreground tabular-nums">
                {compactNumber(stats.viewsReceived)}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted">
                Reads
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Settings + recent bylines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Edit profile form */}
        <section className="lg:col-span-7 rounded-lg bg-surface-lowest border border-border p-6 sm:p-8 flex flex-col gap-6">
          <div className="border-b border-border pb-4">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Profile details
            </h2>
            <p className="font-sans text-sm text-muted mt-1">
              Manage your public byline and editorial bio.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full name" error={errors.name}>
                <input
                  type="text"
                  value={form.name}
                  onChange={update("name")}
                  autoComplete="name"
                  className={inputClass}
                />
              </Field>

              <Field label="Handle" error={errors.handle} hint="Your public @name">
                <input
                  type="text"
                  value={form.handle}
                  onChange={update("handle")}
                  placeholder="yourhandle"
                  autoComplete="username"
                  className={`${inputClass} font-mono text-[13px]`}
                />
              </Field>
            </div>

            <IconField label="Work email" icon="mail">
              <input
                type="email"
                value={profile.email ?? ""}
                readOnly
                aria-readonly="true"
                className={`${inputClass} !pl-10 bg-surface-low cursor-default`}
              />
            </IconField>

            <ImageUpload
              label="Avatar image"
              purpose="userAvatar"
              value={form.image}
              onChange={(url) =>
                setForm((prev) => ({ ...prev, image: url }))
              }
              hint="Upload a square photo, or paste a link below."
              aspectClass="h-28 w-28 rounded-full"
            />
            <Field label="Or paste an avatar URL" error={errors.image}>
              <input
                type="url"
                value={form.image}
                onChange={update("image")}
                placeholder="https://images.example.com/avatar.jpg"
                className={`${inputClass} font-mono text-[13px]`}
              />
            </Field>

            <Field label="Editorial bio" error={errors.bio}>
              <textarea
                rows={3}
                value={form.bio}
                onChange={update("bio")}
                placeholder="A short bio shown on your posts and profile."
                className={`${inputClass} resize-y`}
              />
            </Field>

            <div className="flex items-center justify-between gap-4 pt-3 border-t border-border">
              <span
                role="status"
                aria-live="polite"
                className={`font-sans text-sm text-success transition-opacity duration-150 ${
                  saved ? "opacity-100" : "opacity-0"
                }`}
              >
                Profile changes saved.
              </span>
              <button
                type="submit"
                disabled={mutation.isPending}
                className={`${btn.primary} ml-auto`}
              >
                <Icon name="check" />
                {mutation.isPending ? "Saving…" : "Save Profile"}
              </button>
            </div>

            {mutation.isError && (
              <p role="alert" className="font-sans text-sm text-danger">
                {mutation.error.message}
              </p>
            )}
          </form>
        </section>

        {/* Recent bylines */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Recent bylines
            </h2>
            <Link
              href="/my-blogs"
              className="font-sans text-sm font-semibold text-primary hover:underline"
            >
              Manage all
            </Link>
          </div>

          {blogsQuery.isPending && (
            <LoadingState label="Loading bylines…" />
          )}

          {blogsQuery.data && recentBlogs.length === 0 && (
            <div className="rounded-lg bg-surface-lowest border border-border p-6">
              <p className="font-sans text-sm text-muted">
                No posts yet.{" "}
                <Link
                  href="/write"
                  className="text-primary font-semibold hover:underline"
                >
                  Write your first dispatch
                </Link>
                .
              </p>
            </div>
          )}

          {recentBlogs.map((blog) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                href={`/blogs/${blog.id}`}
                className="rounded-lg bg-surface-lowest border border-border p-5 flex flex-col gap-2 hover:border-primary transition-colors duration-150"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary truncate">
                    {blog.tags[0]?.name ?? "Dispatch"}
                  </span>
                  <span className="font-mono text-[11px] text-muted tabular-nums shrink-0">
                    {formatMonoDate(blog.createdAt)}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground line-clamp-2">
                  {blog.title}
                </h3>
                <p className="font-sans text-sm text-muted tabular-nums">
                  {blog.viewCount.toLocaleString()} reads ·{" "}
                  {readingTime(blog.content)} min read
                  {!blog.published && " · draft"}
                </p>
              </Link>
            </motion.div>
          ))}
        </aside>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileContent />
    </RequireAuth>
  );
}