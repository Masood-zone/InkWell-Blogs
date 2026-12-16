import z from "zod";

export const createCommentSchema = z.object({
  content: z.string().min(1, "Comment is required").max(2000),
  blogId: z.number().int().positive("Invalid blog ID"),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;