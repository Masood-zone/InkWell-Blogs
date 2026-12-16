import type { Request, Response } from "express";
import { createCommentSchema } from "./comment.schema";
import * as commentService from "./comment.service";
import { AppError } from "../../utils/app-error";
import { sendSuccess } from "../../utils/api-response";

function parseId(value: string | string[]) {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid comment ID", 400);
  }

  return id;
}

export async function createComment(req: Request, res: Response) {
  const data = createCommentSchema.parse(req.body);
  const comment = await commentService.createComment(req.user!.id, data);

  return sendSuccess(res, "Comment added", comment, 201);
}

export async function getComments(req: Request, res: Response) {
  const blogId = parseId(req.params.blogId);
  const comments = await commentService.getCommentsByBlog(blogId);

  return sendSuccess(res, "Comments fetched successfully", comments);
}

export async function deleteComment(req: Request, res: Response) {
  const id = parseId(req.params.id);
  await commentService.deleteComment(id, req.user!);

  return sendSuccess(res, "Comment deleted");
}