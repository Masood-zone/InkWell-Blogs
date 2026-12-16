"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchComments,
  createComment,
  deleteComment,
} from "@/api/comments";
import { useSession } from "@/lib/auth-client";
import { commentSchema } from "@/schemas/blog";
import { LoadingState } from "./states";
import { btn, Icon } from "./button";
import { Avatar } from "./avatar";
import { inputClass } from "./form-field";
import { formatDate } from "@/lib/format";
import Link from "next/link";

export function CommentsSection({ blogId }: { blogId: number }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const commentsQuery = useQuery({
    queryKey: ["comments", blogId],
    queryFn: () => fetchComments(blogId),
  });

  const createMutation = useMutation({
    mutationFn: (text: string) => createComment(blogId, text),
    onSuccess: () => {
      setContent("");
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["comments", blogId] });
      queryClient.invalidateQueries({ queryKey: ["blog", blogId] });
    },
    onError: (err: Error) => setError(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteComment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", blogId] });
      queryClient.invalidateQueries({ queryKey: ["blog", blogId] });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = commentSchema.safeParse({ content });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    createMutation.mutate(parsed.data.content);
  }

  return (
    <section className="mt-12 border-t border-border pt-10">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Comments
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted tabular-nums">
          {commentsQuery.data?.length ?? 0} total
        </span>
      </div>

      {session ? (
        <form onSubmit={handleSubmit} className="mt-5">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts…"
            rows={3}
            aria-label="Write a comment"
            className={`${inputClass} resize-y`}
          />
          {error && (
            <p role="alert" className="mt-1 text-sm text-danger">
              {error}
            </p>
          )}
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={createMutation.isPending}
            className={`mt-3 ${btn.primarySm}`}
          >
            <Icon name="send" />
            {createMutation.isPending ? "Posting…" : "Post comment"}
          </motion.button>
        </form>
      ) : (
        <p className="mt-5 text-sm text-muted">
          <Link href="/sign-in" className="text-primary font-semibold hover:underline">
            Sign in
          </Link>{" "}
          to join the discussion.
        </p>
      )}

      <div className="mt-8 flex flex-col gap-4">
        {commentsQuery.isPending && <LoadingState label="Loading comments…" />}

        <AnimatePresence initial={false}>
          {commentsQuery.data?.map((comment) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-lg border border-border bg-surface-lowest p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar
                    name={comment.author.name}
                    src={comment.author.image}
                    size="sm"
                  />
                  <span className="font-sans text-sm font-semibold text-foreground truncate">
                    {comment.author.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-[11px] text-muted tabular-nums">
                    {formatDate(comment.createdAt)}
                  </span>
                  {session?.user?.id === comment.authorId && (
                    <button
                      onClick={() => deleteMutation.mutate(comment.id)}
                      aria-label="Delete comment"
                      className="text-muted hover:text-danger transition-colors"
                    >
                      <Icon name="delete" className="text-[16px]" />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 font-sans text-[15px] leading-6 text-foreground whitespace-pre-wrap">
                {comment.content}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>

        {commentsQuery.data?.length === 0 && (
          <p className="font-sans text-sm text-muted py-4">
            No comments yet. Be the first to weigh in.
          </p>
        )}
      </div>
    </section>
  );
}