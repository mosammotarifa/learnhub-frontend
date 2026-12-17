import { z } from "zod";

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name cannot exceed 80 characters"),

  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^[+\d\s()-]{6,20}$/.test(value),
      "Please provide a valid phone number",
    ),

  image: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.url().safeParse(value).success,
      "Please provide a valid image URL",
    ),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
