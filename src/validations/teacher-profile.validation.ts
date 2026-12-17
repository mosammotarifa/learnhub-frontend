import { z } from "zod";

export function parseExpertiseList(value: string): string[] {
  return value
    .split(/[,\r\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

const optionalUrlField = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || z.url().safeParse(value).success,
    "Please enter a valid URL",
  );

export const teacherProfileSchema = z.object({
  headline: z
    .string()
    .trim()
    .min(3, "Headline must be at least 3 characters")
    .max(160, "Headline cannot exceed 160 characters"),

  bio: z
    .string()
    .trim()
    .min(10, "Bio must be at least 10 characters")
    .max(3000, "Bio cannot exceed 3000 characters"),

  expertiseText: z
    .string()
    .refine(
      (value) => parseExpertiseList(value).length > 0,
      "Add at least one area of expertise (comma or newline separated)",
    ),

  experienceYears: z
    .string()
    .trim()
    .refine(
      (value) =>
        value !== "" && !Number.isNaN(Number(value)) && Number(value) >= 0,
      "Experience years must be 0 or greater",
    ),

  qualifications: z
    .string()
    .trim()
    .min(10, "Qualifications must be at least 10 characters")
    .max(500, "Qualifications cannot exceed 500 characters"),

  website: optionalUrlField,
  linkedin: optionalUrlField,
  github: optionalUrlField,
  youtube: optionalUrlField,
});

export type TeacherProfileFormValues = z.infer<typeof teacherProfileSchema>;
