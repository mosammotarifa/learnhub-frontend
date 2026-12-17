"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@base-ui/react/dialog";
import { GraduationCap, Loader2, Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api-client";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import type {
  Category,
  Course,
  CourseLevel,
  CreateCourseBody,
} from "@/types/course.type";
import type { UserProfile } from "@/types/profile.type";
import {
  courseFormSchema,
  parseLineList,
  toSlug,
  type CourseFormValues,
} from "@/validations/course.validation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CourseDialogProps {
  user: UserProfile | null;
  categories: Category[];
  course?: Course;
  onSaved?: () => void;
  onCreated?: () => void;
}

function buildDefaults(course?: Course): CourseFormValues {
  const catId = course?.categoryId ?? getEntityId(course?.category) ?? "";
  return {
    categoryId: catId ? String(catId) : "",
    title: course?.title ?? "",
    slug: course?.slug ?? "",
    subtitle: course?.subtitle ?? "",
    description: course?.description ?? "",
    thumbnail: course?.thumbnail ?? "",
    language: course?.language ?? "English",
    level: (course?.level as CourseLevel) ?? "beginner",
    requirementsText: course?.requirements?.join("\n") ?? "",
    learningOutcomesText: course?.learningOutcomes?.join("\n") ?? "",
    price: course?.price !== undefined ? String(course.price) : "0",
    duration: course?.duration !== undefined ? String(course.duration) : "60",
  };
}

export function CourseFormDialog({
  user,
  categories,
  course,
  onSaved,
  onCreated,
}: CourseDialogProps) {
  const isEditing = Boolean(course);
  const [open, setOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(course?.slug));
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: buildDefaults(course),
  });

  const canCreate = user?.role === "teacher";
  const idPrefix = getEntityId(course) || "new";

  const onSubmit = async (values: CourseFormValues) => {
    setServerError(null);

    const payload: CreateCourseBody = {
      categoryId: values.categoryId,
      title: values.title.trim(),
      slug: values.slug.trim(),
      subtitle: values.subtitle.trim(),
      description: values.description.trim(),
      thumbnail: values.thumbnail.trim(),
      language: values.language.trim(),
      level: values.level,
      requirements: parseLineList(values.requirementsText),
      learningOutcomes: parseLineList(values.learningOutcomesText),
      price: Number(values.price),
      duration: Number(values.duration),
    };

    try {
      if (isEditing && course) {
        const courseId = getEntityId(course);
        const response = await courseService.updateCourse(courseId, payload);
        toast.success(response.message || "Course updated!");
      } else {
        const response = await courseService.createCourse(payload);
        toast.success(response.message || "Course created as draft!");
        reset(buildDefaults());
        setSlugTouched(false);
      }

      setOpen(false);
      onSaved?.();
      onCreated?.();
    } catch (error) {
      if (error instanceof ApiError) {
        const msg = error.errors?.length
          ? `${error.message}: ${error.errors.map((e) => e.message).join(", ")}`
          : error.message;
        setServerError(msg);
        toast.error(msg);
        return;
      }
      const fallback = isEditing
        ? "Unable to update course. Please try again."
        : "Unable to create course. Please try again.";
      setServerError(fallback);
      toast.error(fallback);
    }
  };

  const titleField = register("title", {
    onChange: (e) => {
      if (!slugTouched && !isEditing) {
        setValue("slug", toSlug(e.target.value), { shouldValidate: false });
      }
    },
  });

  const slugField = register("slug", {
    onChange: () => setSlugTouched(true),
  });

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) {
          reset(buildDefaults(course));
          setSlugTouched(Boolean(course?.slug));
        } else {
          setServerError(null);
        }
      }}
    >
      {isEditing ? (
        <Dialog.Trigger className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted">
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Dialog.Trigger>
      ) : (
        <Dialog.Trigger className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700">
          <Plus className="h-4 w-4" />
          Add Course
        </Dialog.Trigger>
      )}

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-white p-6 shadow-xl outline-none transition-[transform,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-slate-900">
                {isEditing ? "Edit Course" : "Add New Course"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {isEditing
                  ? "Update your course details below."
                  : canCreate
                    ? "Create a new course draft and submit it for review."
                    : "Only approved teachers can publish courses on LearnHub."}
              </Dialog.Description>
            </div>
            <Dialog.Close className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Dialog.Close>
          </div>

          {!user ? (
            <div className="space-y-4 rounded-xl border border-border/80 bg-slate-50 p-5 text-center">
              <GraduationCap className="mx-auto h-8 w-8 text-indigo-600" />
              <p className="text-sm text-slate-700">
                Sign in with an approved teacher account to create courses.
              </p>
              <Button
                nativeButton={false}
                render={<Link href="/login" />}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Sign in
              </Button>
            </div>
          ) : !canCreate ? (
            <div className="space-y-4 rounded-xl border border-border/80 bg-slate-50 p-5 text-center">
              <GraduationCap className="mx-auto h-8 w-8 text-indigo-600" />
              <p className="text-sm text-slate-700">
                Your current role is{" "}
                <span className="font-semibold capitalize">{user.role}</span>.
                {user.role === "student"
                  ? " Apply to become a teacher from your dashboard to create courses."
                  : " Switch to an approved teacher account to create courses."}
              </p>
              {user.role === "student" && (
                <Button
                  nativeButton={false}
                  render={<Link href="/dashboard?tab=apply-teacher" />}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Apply to Become a Teacher
                </Button>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
                >
                  {serverError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`course-title-${idPrefix}`}>Title</Label>
                  <Input
                    id={`course-title-${idPrefix}`}
                    placeholder="e.g. Modern Full-Stack TypeScript"
                    aria-invalid={Boolean(errors.title)}
                    {...titleField}
                  />
                  {errors.title && (
                    <p className="text-xs text-destructive">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`course-slug-${idPrefix}`}>Slug</Label>
                  <Input
                    id={`course-slug-${idPrefix}`}
                    placeholder="modern-full-stack-typescript"
                    aria-invalid={Boolean(errors.slug)}
                    {...slugField}
                  />
                  {errors.slug && (
                    <p className="text-xs text-destructive">
                      {errors.slug.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`course-subtitle-${idPrefix}`}>Subtitle</Label>
                <Input
                  id={`course-subtitle-${idPrefix}`}
                  placeholder="A concise one-line summary of your course"
                  aria-invalid={Boolean(errors.subtitle)}
                  {...register("subtitle")}
                />
                {errors.subtitle && (
                  <p className="text-xs text-destructive">
                    {errors.subtitle.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor={`course-category-${idPrefix}`}>
                    Category
                  </Label>
                  <select
                    id={`course-category-${idPrefix}`}
                    aria-invalid={Boolean(errors.categoryId)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...register("categoryId")}
                  >
                    <option value="">Select category</option>
                    {categories.map((cat, idx) => {
                      const catId = getEntityId(cat);
                      return (
                        <option
                          key={getItemKey(cat, idx, "cat")}
                          value={catId}
                        >
                          {cat.name}
                        </option>
                      );
                    })}
                  </select>
                  {errors.categoryId && (
                    <p className="text-xs text-destructive">
                      {errors.categoryId.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`course-level-${idPrefix}`}>Level</Label>
                  <select
                    id={`course-level-${idPrefix}`}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...register("level")}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`course-language-${idPrefix}`}>
                    Language
                  </Label>
                  <Input
                    id={`course-language-${idPrefix}`}
                    placeholder="English"
                    aria-invalid={Boolean(errors.language)}
                    {...register("language")}
                  />
                  {errors.language && (
                    <p className="text-xs text-destructive">
                      {errors.language.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor={`course-price-${idPrefix}`}>
                    Price (USD)
                  </Label>
                  <Input
                    id={`course-price-${idPrefix}`}
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    aria-invalid={Boolean(errors.price)}
                    {...register("price")}
                  />
                  {errors.price && (
                    <p className="text-xs text-destructive">
                      {errors.price.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`course-duration-${idPrefix}`}>
                    Duration (minutes)
                  </Label>
                  <Input
                    id={`course-duration-${idPrefix}`}
                    type="number"
                    min="1"
                    placeholder="120"
                    aria-invalid={Boolean(errors.duration)}
                    {...register("duration")}
                  />
                  {errors.duration && (
                    <p className="text-xs text-destructive">
                      {errors.duration.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`course-thumbnail-${idPrefix}`}>
                    Thumbnail URL
                  </Label>
                  <Input
                    id={`course-thumbnail-${idPrefix}`}
                    type="url"
                    placeholder="https://example.com/cover.jpg"
                    aria-invalid={Boolean(errors.thumbnail)}
                    {...register("thumbnail")}
                  />
                  {errors.thumbnail && (
                    <p className="text-xs text-destructive">
                      {errors.thumbnail.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`course-description-${idPrefix}`}>
                  Description
                </Label>
                <textarea
                  id={`course-description-${idPrefix}`}
                  rows={3}
                  placeholder="Detailed description of what the course covers..."
                  aria-invalid={Boolean(errors.description)}
                  className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`course-requirements-${idPrefix}`}>
                    Requirements (one per line)
                  </Label>
                  <textarea
                    id={`course-requirements-${idPrefix}`}
                    rows={3}
                    placeholder={"Basic JavaScript knowledge\nA computer with Node.js"}
                    aria-invalid={Boolean(errors.requirementsText)}
                    className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...register("requirementsText")}
                  />
                  {errors.requirementsText && (
                    <p className="text-xs text-destructive">
                      {errors.requirementsText.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`course-outcomes-${idPrefix}`}>
                    Learning outcomes (one per line)
                  </Label>
                  <textarea
                    id={`course-outcomes-${idPrefix}`}
                    rows={3}
                    placeholder={"Build REST APIs\nDeploy Next.js apps"}
                    aria-invalid={Boolean(errors.learningOutcomesText)}
                    className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...register("learningOutcomesText")}
                  />
                  {errors.learningOutcomesText && (
                    <p className="text-xs text-destructive">
                      {errors.learningOutcomesText.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t pt-4">
                <Dialog.Close className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted">
                  Cancel
                </Dialog.Close>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-9 bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : isEditing ? (
                    "Save Changes"
                  ) : (
                    "Create Course"
                  )}
                </Button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const AddCourseDialog = CourseFormDialog;
