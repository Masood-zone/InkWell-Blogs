import { api } from "./client";
import type { ApiSuccess } from "@/types/api";
import type {
  Blog,
  BlogInput,
  BlogListResult,
  LikeResult,
} from "@/types/blog";

export interface ListBlogsParams {
  page?: number;
  limit?: number;
  search?: string;
  tag?: string;
  authorId?: string;
  status?: "published" | "draft" | "all";
}

export async function fetchBlogs(
  params: ListBlogsParams = {}
): Promise<BlogListResult> {
  const { data } = await api.get<ApiSuccess<BlogListResult>>("/api/blogs", {
    params,
  });
  return data.data;
}

export async function fetchBlog(id: number): Promise<Blog> {
  const { data } = await api.get<ApiSuccess<Blog>>(`/api/blogs/${id}`);
  return data.data;
}

export async function createBlog(input: BlogInput): Promise<Blog> {
  const { data } = await api.post<ApiSuccess<Blog>>("/api/blogs", input);
  return data.data;
}

export async function updateBlog(
  id: number,
  input: Partial<BlogInput>
): Promise<Blog> {
  const { data } = await api.patch<ApiSuccess<Blog>>(`/api/blogs/${id}`, input);
  return data.data;
}

export async function deleteBlog(id: number): Promise<void> {
  await api.delete(`/api/blogs/${id}`);
}

export async function toggleLike(id: number): Promise<LikeResult> {
  const { data } = await api.post<ApiSuccess<LikeResult>>(
    `/api/blogs/${id}/like`
  );
  return data.data;
}