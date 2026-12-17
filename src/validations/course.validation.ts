import { z } from "zod";

function parseLineList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export const courseFormSchema = z.object({
  categoryId: z.string().min(1, "Please select a category"),

  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),

  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase letters, numbers, and hyphens",
    ),

  subtitle: z
    .string()
    .trim()
    .min(5, "Subtitle must be at least 5 characters")
    .max(200, "Subtitle cannot exceed 200 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description cannot exceed 5000 characters"),

  thumbnail: z
    .string()
    .trim()
    .refine(
      (value) => z.url().safeParse(value).success,
      "Please provide a valid thumbnail URL",
    ),

  language: z
    .string()
    .trim()
    .min(2, "Language is required"),

  level: z.enum(["beginner", "intermediate", "advanced"]),

  requirementsText: z
    .string()
    .refine(
      (value) => parseLineList(value).length > 0,
      "Add at least one requirement (one per line)",
    ),

  learningOutcomesText: z
    .string()
    .refine(
      (value) => parseLineList(value).length > 0,
      "Add at least one learning outcome (one per line)",
    ),

  price: z
    .string()
    .trim()
    .refine(
      (value) =>
        value !== "" && !Number.isNaN(Number(value)) && Number(value) >= 0,
      "Price must be 0 or greater",
    ),

  duration: z
    .string()
    .trim()
    .refine(
      (value) =>
        value !== "" && !Number.isNaN(Number(value)) && Number(value) > 0,
      "Duration must be greater than 0",
    ),
});

export type CourseFormValues = z.infer<typeof courseFormSchema>;

export function toSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export { parseLineList };
