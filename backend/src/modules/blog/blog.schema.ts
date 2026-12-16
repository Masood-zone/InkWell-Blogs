import z from "zod";

export const createBlogSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  shortDescription: z
    .string()
    .min(1, "Short description is required")
    .max(500),
  content: z.string().min(1, "Blog content is required"),
  published: z.boolean().optional(),
  coverImage: z.url("Cover image must be a valid URL").max(500).optional(),
  tags: z.array(z.string().min(1)).max(10).optional(),
});

export const updateBlogSchema = createBlogSchema
  .partial()
  .omit({ tags: true })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const listBlogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(200).optional(),
  tag: z.string().trim().max(60).optional(),
  authorId: z.string().trim().max(191).optional(),
  status: z.enum(["published", "draft", "all"]).optional(),
});

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>;
export type ListBlogsQuery = z.infer<typeof listBlogsQuerySchema>;