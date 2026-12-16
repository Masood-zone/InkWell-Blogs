import { api } from "./client";
import type { ApiSuccess } from "@/types/api";
import type { Comment } from "@/types/blog";

export async function fetchComments(blogId: number): Promise<Comment[]> {
  const { data } = await api.get<ApiSuccess<Comment[]>>(
    `/api/comments/blog/${blogId}`
  );
  return data.data;
}

export async function createComment(
  blogId: number,
  content: string
): Promise<Comment> {
  const { data } = await api.post<ApiSuccess<Comment>>("/api/comments", {
    blogId,
    content,
  });
  return data.data;
}

export async function deleteComment(id: number): Promise<void> {
  await api.delete(`/api/comments/${id}`);
}