import { prisma } from "../../../lib/prisma";

export async function getTags() {
  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { blogs: true } },
    },
  });

  return tags.map(({ _count, ...tag }) => ({
    ...tag,
    blogCount: _count.blogs,
  }));
}