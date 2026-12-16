import { api } from "./client";
import type { ApiSuccess } from "@/types/api";
import type { Tag } from "@/types/blog";

export async function fetchTags(): Promise<Tag[]> {
  const { data } = await api.get<ApiSuccess<Tag[]>>("/api/tags");
  return data.data;
}