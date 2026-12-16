import z from "zod";

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    handle: z
      .string()
      .trim()
      .regex(
        /^[a-z0-9_]{3,30}$/,
        "Handle must be 3-30 characters: lowercase letters, numbers, underscores"
      )
      .optional(),
    bio: z.string().trim().max(500).optional(),
    image: z.url("Image must be a valid URL").max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;