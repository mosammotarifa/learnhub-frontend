
import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name cannot exceed 80 characters"),

  email: z
    .email("Please provide a valid email address"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
});

export const loginSchema = z.object({
  email: z.email("Please provide a valid email address"),

  password: z
    .string()
    .min(1, "Password is required"),
});

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name cannot exceed 80 characters")
      .optional(),

    image: z
      .url("Please provide a valid image URL")
      .nullable()
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.name !== undefined || data.image !== undefined,
    { message: "At least one field is required" },
  );

export type RegisterFormValues = z.infer<typeof registerSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type UpdateProfileFormValues = z.infer<
  typeof updateProfileSchema
>;
