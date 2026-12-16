import { prisma } from "../../../lib/prisma";
import { AppError } from "../../utils/app-error";

import type {
  CreateBlogInput,
  UpdateBlogInput,
  ListBlogsQuery,
} from "./blog.schema";

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function connectTags(tagNames: string[]) {
  const tags = await Promise.all(
    tagNames.map(async (name) => {
      const slug = slugify(name);
      if (!slug) return null;

      return prisma.tag.upsert({
        where: { slug },
        update: { name: name.trim() },
        create: { name: name.trim(), slug },
      });
    })
  );

  return tags.filter((tag): tag is NonNullable<typeof tag> => tag !== null);
}

export async function createBlog(
  authorId: string,
  data: CreateBlogInput
) {
  const { tags, ...blogData } = data;

  const tagConnections = tags?.length
    ? { connect: await connectTags(tags) }
    : undefined;

  return prisma.blog.create({
    data: {
      ...blogData,
      authorId,
      ...(tagConnections && { tags: tagConnections }),
    },
    include: {
      author: { select: { id: true, name: true, image: true, handle: true, bio: true } },
      tags: true,
      _count: { select: { likes: true, comments: true } },
    },
  });
}

export async function getBlogs(
  query: ListBlogsQuery,
  user?: { id: string; role: string }
) {
  const { page, limit, search, tag, authorId, status } = query;
  const skip = (page - 1) * limit;

  // Drafts are only visible to their author (or an admin) via ?status=draft|all
  const canSeeDrafts =
    !!user &&
    !!authorId &&
    (user.id === authorId || user.role === "admin");

  const publishedFilter =
    status === "draft" && canSeeDrafts
      ? { published: false }
      : status === "all" && canSeeDrafts
        ? {}
        : { published: true };

  const where = {
    ...publishedFilter,
    ...(authorId && { authorId }),
    ...(tag && { tags: { some: { slug: tag } } }),
    ...(search && {
      OR: [
        { title: { contains: search } },
        { shortDescription: { contains: search } },
      ],
    }),
  };

  const [blogs, total] = await Promise.all([
    prisma.blog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        author: { select: { id: true, name: true, image: true, handle: true, bio: true } },
        tags: true,
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.blog.count({ where }),
  ]);

  return {
    blogs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getBlogById(id: number, userId?: string) {
  const blog = await prisma.blog.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, image: true, handle: true, bio: true } },
      tags: true,
      _count: { select: { likes: true, comments: true } },
    },
  });

  if (!blog) {
    throw new AppError("Blog not found", 404);
  }

  // Count the view (fire-and-forget; response reflects the pre-increment value + 1)
  prisma.blog
    .update({ where: { id }, data: { viewCount: { increment: 1 } } })
    .catch(() => {});

  const likedByMe = userId
    ? await prisma.like.findUnique({
        where: { blogId_userId: { blogId: id, userId } },
      })
    : null;

  return {
    ...blog,
    viewCount: blog.viewCount + 1,
    likedByMe: likedByMe !== null,
  };
}

async function assertAuthorOrAdmin(id: number, user: { id: string; role: string }) {
  const blog = await prisma.blog.findUnique({
    where: { id },
    select: { authorId: true },
  });

  if (!blog) {
    throw new AppError("Blog not found", 404);
  }

  if (blog.authorId !== user.id && user.role !== "admin") {
    throw new AppError("You can only modify your own blogs", 403);
  }

  return blog;
}

export async function updateBlog(
  id: number,
  user: { id: string; role: string },
  data: UpdateBlogInput
) {
  await assertAuthorOrAdmin(id, user);

  return prisma.blog.update({
    where: { id },
    data,
    include: {
      author: { select: { id: true, name: true, image: true, handle: true, bio: true } },
      tags: true,
      _count: { select: { likes: true, comments: true } },
    },
  });
}

export async function deleteBlog(
  id: number,
  user: { id: string; role: string }
) {
  await assertAuthorOrAdmin(id, user);

  await prisma.blog.delete({ where: { id } });
}

export async function toggleLike(id: number, userId: string) {
  const blog = await prisma.blog.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!blog) {
    throw new AppError("Blog not found", 404);
  }

  const existing = await prisma.like.findUnique({
    where: { blogId_userId: { blogId: id, userId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({
      data: { blogId: id, userId },
    });
  }

  const likes = await prisma.like.count({ where: { blogId: id } });

  return { liked: !existing, likes };
}