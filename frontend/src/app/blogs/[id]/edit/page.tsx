import { EditBlog } from "./edit-blog";

export const instant = false;

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditBlog blogId={Number(id)} />;
}