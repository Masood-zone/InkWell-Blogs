import type { Request, Response } from "express";
import { updateProfileSchema } from "./user.schema";
import * as userService from "./user.service";
import { AppError } from "../../utils/app-error";
import { sendSuccess } from "../../utils/api-response";

function parseUserId(value: string | string[]) {
  if (typeof value !== "string" || value.length === 0) {
    throw new AppError("Invalid user ID", 400);
  }
  return value;
}

export async function getMe(req: Request, res: Response) {
  const profile = await userService.getOwnProfile(req.user!.id);

  return sendSuccess(res, "Profile fetched successfully", profile);
}

export async function getUser(req: Request, res: Response) {
  const id = parseUserId(req.params.id);
  const profile = await userService.getPublicProfile(id);

  return sendSuccess(res, "Profile fetched successfully", profile);
}

export async function updateMe(req: Request, res: Response) {
  const data = updateProfileSchema.parse(req.body);
  const profile = await userService.updateProfile(req.user!.id, data);

  return sendSuccess(res, "Profile updated successfully", profile);
}