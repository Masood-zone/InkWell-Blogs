import type { Request, Response } from "express";
import { uploadImageBuffer } from "../../../lib/cloudinary";
import { AppError } from "../../utils/app-error";
import { sendSuccess } from "../../utils/api-response";

/** purpose → Cloudinary folder */
const UPLOAD_FOLDERS: Record<string, string> = {
  blogCover: "signal-ledger/blogs/covers",
  userAvatar: "signal-ledger/users/avatars",
};

export async function uploadImage(req: Request, res: Response) {
  const file = req.file;

  if (!file) {
    throw new AppError("A file is required (field name: file)", 400);
  }

  if (!file.mimetype.startsWith("image/")) {
    throw new AppError("Only image uploads are supported", 400);
  }

  const purpose = String(req.body?.purpose ?? "blogCover");
  const folder = UPLOAD_FOLDERS[purpose] ?? "signal-ledger/uploads";

  const upload = await uploadImageBuffer({
    buffer: file.buffer,
    folder,
    filename: file.originalname,
  });

  return sendSuccess(res, "File uploaded successfully", {
    ...upload,
    originalName: file.originalname,
    previewUrl: upload.secure_url,
  });
}