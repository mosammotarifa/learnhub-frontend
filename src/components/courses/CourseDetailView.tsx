"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Loader2,
  PlayCircle,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { useAuth } from "@/hooks/use-auth";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import { dashboardService } from "@/services/dashboard.service";
import type { Course, CourseSection } from "@/types/course.type";

import { CourseReviewsSection } from "@/components/courses/CourseReviewsSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CourseDetailViewProps {
  slug: string;
}

export function CourseDetailView({ slug }: CourseDetailViewProps) {
  const { user } = useAuth();
  const [isEnrolling, setIsEnrolling] = useState(false);

  const fetchDetail = useCallback(async () => {
    const courseData = await courseService.getCourseBySlug(slug);
    const cId = getEntityId(courseData);
    if (!cId) {
      return { course: courseData ?? null, sections: [] as CourseSection[] };
    }

    const sections = await courseService
      .getCourseSections(cId)
      .catch(() => [] as CourseSection[]);

    return { course: courseData, sections };
  }, [slug]);

  const {
    data: { course, sections },
    loading: isLoading,
  } = useAsyncData<{
    course: Course | null;
    sections: CourseSection[];
  }>(fetchDetail, { course: null, sections: [] });

  const resolvedCourseId = getEntityId(course);

  const checkEnrollment = useCallback(async () => {
    if (!user || user.role !== "student" || !resolvedCourseId) {
      return false;
    }
    const res = await dashboardService.getMyEnrollments().catch(() => null);
    if (!res) return false;
    return res.items.some(
      (item) =>
        item.courseId === resolvedCourseId ||
        getEntityId(item.course) === resolvedCourseId,
    );
  }, [user, resolvedCourseId]);

  const { data: isEnrolled } = useAsyncData<boolean>(
    checkEnrollment,
    false,
    "Unable to check enrollment status.",
  );

  const handleEnroll = async () => {
    if (!course) return;
    if (!user) {
      toast.error("Please sign in to enroll in this course.");
      return;
    }

    setIsEnrolling(true);
    try {
      const res = await dashboardService.createCheckoutSession(
        getEntityId(course),
      );
      const url = res.data?.url ?? res.data?.checkoutUrl;
      if (url) {
        window.location.href = url;
        return;
      }
      toast.success(res.message || "Checkout session created!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to start enrollment.",
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-56 animate-pulse rounded-3xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!course) {
    return (
      <Card className="mx-auto max-w-lg border bg-white py-12 text-center shadow-xs">
        <CardContent className="space-y-4">
          <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
          <h1 className="text-xl font-bold">Course not found</h1>
          <p className="text-sm text-muted-foreground">
            This course may have been removed or is not published yet.
          </p>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/courses" />}
          >
            Back to Courses
          </Button>
        </CardContent>
      </Card>
    );
  }

  const courseId = getEntityId(course);
  const teacherId =
    course.teacherId || getEntityId(course.teacher) || getEntityId(course.instructor);
  const isFree = Number(course.price) === 0;
  const instructor =
    course.teacher?.name ?? course.instructor?.name ?? "LearnHub Instructor";

  return (
    <div className="space-y-8">
      <Link
        href="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Courses
      </Link>

      {/* Hero */}
      <section className="grid gap-6 rounded-3xl bg-slate-950 p-6 text-white shadow-lg sm:p-10 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            {course.category?.name && (
              <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-300">
                {course.category.name}
              </span>
            )}
            {course.level && (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium capitalize text-slate-200">
                {course.level}
              </span>
            )}
            {course.language && (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
                {course.language}
              </span>
            )}
            {course.duration ? (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
                {course.duration} mins
              </span>
            ) : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            {course.title}
          </h1>
          {course.subtitle && (
            <p className="max-w-2xl text-base font-medium text-indigo-200">
              {course.subtitle}
            </p>
          )}
          {course.description && (
            <p className="max-w-2xl text-sm leading-6 text-slate-300">
              {course.description}
            </p>
          )}
          <p className="text-xs text-slate-400">
            Instructor:{" "}
            {teacherId ? (
              <Link
                href={`/teachers/${teacherId}`}
                className="font-medium text-indigo-300 underline-offset-2 hover:text-white hover:underline"
              >
                {instructor}
              </Link>
            ) : (
              <span className="font-medium text-white">{instructor}</span>
            )}
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6 lg:col-span-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Course Price
          </p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-3xl font-bold">
              {isFree ? "Free" : `$${Number(course.price).toFixed(2)}`}
            </p>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Enrolled
              </span>
            )}
          </div>

          {isEnrolled && courseId ? (
            <>
              <Button
                nativeButton={false}
                render={<Link href={`/learn/${courseId}`} />}
                className="h-10 w-full bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <PlayCircle className="h-4 w-4" />
                Continue Learning
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/dashboard?tab=enrollments" />}
                className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                View in My Enrollments
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleEnroll}
                disabled={isEnrolling}
                className="h-10 w-full bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {isEnrolling ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : isFree ? (
                  "Enroll for Free"
                ) : (
                  "Enroll Now"
                )}
              </Button>
              {user?.role === "student" && courseId && (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={`/learn/${courseId}`} />}
                  className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <PlayCircle className="h-4 w-4" />
                  Open Learning Player
                </Button>
              )}
            </>
          )}
        </div>
      </section>

      {/* Learning Outcomes & Requirements */}
      {((course.learningOutcomes && course.learningOutcomes.length > 0) ||
        (course.requirements && course.requirements.length > 0)) && (
        <div className="grid gap-6 md:grid-cols-2">
          {course.learningOutcomes && course.learningOutcomes.length > 0 && (
            <Card className="border bg-white shadow-xs">
              <CardHeader>
                <CardTitle className="text-base">
                  What you&apos;ll learn
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {course.learningOutcomes.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {course.requirements && course.requirements.length > 0 && (
            <Card className="border bg-white shadow-xs">
              <CardHeader>
                <CardTitle className="text-base">Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                  {course.requirements.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Curriculum & Reviews */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border bg-white shadow-xs lg:col-span-7">
          <CardHeader>
            <CardTitle>Course Curriculum</CardTitle>
          </CardHeader>
          <CardContent>
            {sections.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Curriculum sections will appear here once added.
              </p>
            ) : (
              <div className="space-y-3">
                {sections.map((section, idx) => (
                  <div
                    key={getItemKey(section, idx, "section")}
                    className="rounded-xl border border-border/70 p-4"
                  >
                    <p className="font-medium text-slate-900">
                      {idx + 1}. {section.title}
                    </p>
                    {section.description && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {section.description}
                      </p>
                    )}
                    {section.lessons && section.lessons.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t pt-2.5">
                        {section.lessons.map((lesson, lIdx) => (
                          <li
                            key={getItemKey(lesson, lIdx, "lesson")}
                            className="flex items-center gap-2 text-xs text-slate-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                            <span>{lesson.title}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {courseId && <CourseReviewsSection courseId={courseId} />}
      </div>
    </div>
  );
}
