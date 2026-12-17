import { z } from "zod";

export const createCourseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description cannot exceed 2000 characters"),

  categoryId: z.string().min(1, "Please select a category"),

  price: z
    .string()
    .trim()
    .refine(
      (value) => value !== "" && !Number.isNaN(Number(value)) && Number(value) >= 0,
      "Price must be 0 or greater",
    ),

  level: z.enum(["beginner", "intermediate", "advanced"]),

  thumbnail: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.url().safeParse(value).success,
      "Please provide a valid thumbnail URL",
    ),
});

export type CreateCourseFormValues = z.infer<typeof createCourseSchema>;
