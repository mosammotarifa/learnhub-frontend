"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@base-ui/react/dialog";
import { GraduationCap, Loader2, Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api-client";
import { getEntityId } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import type { Category, Course, CourseLevel } from "@/types/course.type";
import type { UserProfile } from "@/types/profile.type";
import {
  createCourseSchema,
  type CreateCourseFormValues,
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

export function CourseFormDialog({
  user,
  categories,
  course,
  onSaved,
  onCreated,
}: CourseDialogProps) {
  const isEditing = Boolean(course);
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCourseFormValues>({
    resolver: zodResolver(createCourseSchema),
    defaultValues: {
      title: course?.title ?? "",
      description: course?.description ?? "",
      categoryId: course?.categoryId ?? course?.category?.id ?? "",
      price: course?.price !== undefined ? String(course.price) : "0",
      level: (course?.level as CourseLevel) ?? "beginner",
      thumbnail: course?.thumbnail ?? "",
    },
  });

  useEffect(() => {
    if (open && course) {
      reset({
        title: course.title ?? "",
        description: course.description ?? "",
        categoryId: course.categoryId ?? course.category?.id ?? "",
        price: course.price !== undefined ? String(course.price) : "0",
        level: (course.level as CourseLevel) ?? "beginner",
        thumbnail: course.thumbnail ?? "",
      });
    }
  }, [open, course, reset]);

  const canCreate = user?.role === "teacher";

  const onSubmit = async (values: CreateCourseFormValues) => {
    setServerError(null);
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      categoryId: values.categoryId,
      price: Number(values.price),
      level: values.level,
      thumbnail: values.thumbnail.trim() ? values.thumbnail.trim() : null,
    };

    try {
      if (isEditing && course) {
        const courseId = getEntityId(course) || course.id;
        const response = await courseService.updateCourse(courseId, payload);
        toast.success(response.message || "Course updated!");
      } else {
        const response = await courseService.createCourse(payload);
        toast.success(response.message || "Course created as draft!");
        reset();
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

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setServerError(null);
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
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-white p-6 shadow-xl outline-none transition-[transform,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-slate-900">
                {isEditing ? "Edit Course" : "Add New Course"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {isEditing
                  ? "Update your course details below."
                  : canCreate
                    ? "Create a new course draft and manage it from your teacher dashboard."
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

              <div className="space-y-1.5">
                <Label htmlFor={`course-title-${course?.id ?? "new"}`}>
                  Course title
                </Label>
                <Input
                  id={`course-title-${course?.id ?? "new"}`}
                  placeholder="e.g. Modern Full-Stack TypeScript"
                  aria-invalid={Boolean(errors.title)}
                  {...register("title")}
                />
                {errors.title && (
                  <p className="text-xs text-destructive">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`course-category-${course?.id ?? "new"}`}>
                    Category
                  </Label>
                  <select
                    id={`course-category-${course?.id ?? "new"}`}
                    aria-invalid={Boolean(errors.categoryId)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...register("categoryId")}
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="text-xs text-destructive">
                      {errors.categoryId.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`course-level-${course?.id ?? "new"}`}>
                    Level
                  </Label>
                  <select
                    id={`course-level-${course?.id ?? "new"}`}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    {...register("level")}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`course-price-${course?.id ?? "new"}`}>
                    Price (USD)
                  </Label>
                  <Input
                    id={`course-price-${course?.id ?? "new"}`}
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
                  <Label htmlFor={`course-thumbnail-${course?.id ?? "new"}`}>
                    Thumbnail URL (optional)
                  </Label>
                  <Input
                    id={`course-thumbnail-${course?.id ?? "new"}`}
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
                <Label htmlFor={`course-description-${course?.id ?? "new"}`}>
                  Description
                </Label>
                <textarea
                  id={`course-description-${course?.id ?? "new"}`}
                  rows={3}
                  placeholder="Describe what students will learn..."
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
