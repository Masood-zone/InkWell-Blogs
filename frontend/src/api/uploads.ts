import { api } from "./client";
import type { ApiSuccess } from "@/types/api";

export type UploadPurpose = "blogCover" | "userAvatar";

export interface UploadedImage {
  public_id: string;
  secure_url: string;
  url: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  originalName?: string;
  previewUrl: string;
}

export async function uploadImage(
  file: File,
  purpose: UploadPurpose
): Promise<UploadedImage> {
  const body = new FormData();
  body.append("file", file);
  body.append("purpose", purpose);

  const { data } = await api.post<ApiSuccess<UploadedImage>>(
    "/api/uploads",
    body
  );
  return data.data;
}