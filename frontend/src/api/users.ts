import { api } from "./client";
import type { ApiSuccess } from "@/types/api";
import type { ProfileInput, UserProfile } from "@/types/user";

export async function fetchMyProfile(): Promise<UserProfile> {
  const { data } = await api.get<ApiSuccess<UserProfile>>("/api/users/me");
  return data.data;
}

export async function fetchProfile(id: string): Promise<UserProfile> {
  const { data } = await api.get<ApiSuccess<UserProfile>>(`/api/users/${id}`);
  return data.data;
}

export async function updateProfile(input: ProfileInput): Promise<UserProfile> {
  const { data } = await api.patch<ApiSuccess<UserProfile>>(
    "/api/users/me",
    input
  );
  return data.data;
}