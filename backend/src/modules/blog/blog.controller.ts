import type { Request, Response } from "express";
import {
  createBlogSchema,
  updateBlogSchema,
  listBlogsQuerySchema,
} from "./blog.schema";
import * as blogService from "./blog.service";
import { AppError } from "../../utils/app-error";
import { sendSuccess } from "../../utils/api-response";

function parseId(value: string | string[]) {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid blog ID", 400);
  }

  return id;
}

export async function createBlog(req: Request, res: Response) {
  const data = createBlogSchema.parse(req.body);
  const blog = await blogService.createBlog(req.user!.id, data);

  return sendSuccess(res, "Blog created successfully", blog, 201);
}

export async function getBlogs(req: Request, res: Response) {
  const query = listBlogsQuerySchema.parse(req.query);
  const result = await blogService.getBlogs(query, req.user);

  return sendSuccess(res, "Blogs fetched successfully", result);
}

export async function getBlog(req: Request, res: Response) {
  const id = parseId(req.params.id);
  const blog = await blogService.getBlogById(id, req.user?.id);

  return sendSuccess(res, "Blog fetched successfully", blog);
}

export async function updateBlog(req: Request, res: Response) {
  const id = parseId(req.params.id);
  const data = updateBlogSchema.parse(req.body);
  const blog = await blogService.updateBlog(id, req.user!, data);

  return sendSuccess(res, "Blog updated successfully", blog);
}

export async function deleteBlog(req: Request, res: Response) {
  const id = parseId(req.params.id);
  await blogService.deleteBlog(id, req.user!);

  return sendSuccess(res, "Blog deleted!");
}

export async function toggleLike(req: Request, res: Response) {
  const id = parseId(req.params.id);
  const result = await blogService.toggleLike(id, req.user!.id);

  return sendSuccess(res, result.liked ? "Blog liked" : "Like removed", result);
}