import { prisma } from "../../../lib/prisma";
import { AppError } from "../../utils/app-error";

import type { UpdateProfileInput } from "./user.schema";

const publicProfileSelect = {
  id: true,
  name: true,
  handle: true,
  bio: true,
  image: true,
  role: true,
  createdAt: true,
} as const;

async function getAuthorStats(userId: string) {
  const [published, drafts, likes, views] = await Promise.all([
    prisma.blog.count({
      where: { authorId: userId, published: true },
    }),
    prisma.blog.count({
      where: { authorId: userId, published: false },
    }),
    prisma.like.count({
      where: { blog: { authorId: userId } },
    }),
    prisma.blog.aggregate({
      where: { authorId: userId, published: true },
      _sum: { viewCount: true },
    }),
  ]);

  return {
    published,
    drafts,
    likesReceived: likes,
    viewsReceived: views._sum.viewCount ?? 0,
  };
}

export async function getOwnProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      ...publicProfileSelect,
      email: true,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const stats = await getAuthorStats(userId);

  return { ...user, stats };
}

export async function getPublicProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicProfileSelect,
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const stats = await getAuthorStats(userId);

  return { ...user, stats };
}

export async function updateProfile(
  userId: string,
  data: UpdateProfileInput
) {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: publicProfileSelect,
  });

  return user;
}