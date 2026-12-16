import type { Request, Response } from "express";
import * as tagService from "./tag.service";
import { sendSuccess } from "../../utils/api-response";

export async function getTags(_req: Request, res: Response) {
  const tags = await tagService.getTags();

  return sendSuccess(res, "Tags fetched successfully", tags);
}