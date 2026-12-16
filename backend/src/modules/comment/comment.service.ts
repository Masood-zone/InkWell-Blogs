import { prisma } from "../../../lib/prisma";
import { AppError } from "../../utils/app-error";

import type { CreateCommentInput } from "./comment.schema";

export async function createComment(authorId: string, data: CreateCommentInput) {
  const blog = await prisma.blog.findUnique({
    where: { id: data.blogId },
    select: { id: true },
  });

  if (!blog) {
    throw new AppError("Blog not found", 404);
  }

  return prisma.comment.create({
    data: {
      content: data.content,
      blogId: data.blogId,
      authorId,
    },
    include: {
      author: { select: { id: true, name: true, image: true, handle: true } },
    },
  });
}

export async function getCommentsByBlog(blogId: number) {
  return prisma.comment.findMany({
    where: { blogId },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, image: true, handle: true } },
    },
  });
}

export async function deleteComment(
  id: number,
  user: { id: string; role: string }
) {
  const comment = await prisma.comment.findUnique({
    where: { id },
    select: { authorId: true },
  });

  if (!comment) {
    throw new AppError("Comment not found", 404);
  }

  if (comment.authorId !== user.id && user.role !== "admin") {
    throw new AppError("You can only delete your own comments", 403);
  }

  await prisma.comment.delete({ where: { id } });
}