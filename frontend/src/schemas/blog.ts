import { z } from "zod";

export const blogFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(255),
  shortDescription: z
    .string()
    .min(10, "Give a short description (10+ characters)")
    .max(500),
  content: z.string().min(50, "Content must be at least 50 characters"),
  coverImage: z.union([
    z.literal(""),
    z.string().trim().url("Cover image must be a valid URL").max(500),
  ]).optional(),
  tags: z.string().max(200).optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1, "Write something first").max(2000),
});

export type BlogFormInput = z.infer<typeof blogFormSchema>;