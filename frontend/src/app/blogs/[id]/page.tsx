import { BlogDetail } from "./blog-detail";

export const instant = false;

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BlogDetail blogId={Number(id)} />;
}