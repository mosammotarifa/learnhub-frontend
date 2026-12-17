"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Loader2,
  PlayCircle,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { useAuth } from "@/hooks/use-auth";
import { getEntityId, getItemKey, unwrapData } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import type { CourseSection, LessonItem } from "@/types/course.type";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CoursePlayerData {
  courseTitle: string;
  sections: CourseSection[];
  completedIds: string[];
}

function extractPlayerData(
  rawLessonsRes: unknown,
  rawProgressRes: unknown,
): CoursePlayerData {
  const payload = unwrapData<Record<string, unknown>>(rawLessonsRes) ?? {};
  let courseTitle = "Course Player";
  let sections: CourseSection[] = [];

  if (Array.isArray(payload)) {
    // Could be sections or flat lessons
    const first = payload[0] as Record<string, unknown> | undefined;
    if (first && Array.isArray(first.lessons)) {
      sections = payload as CourseSection[];
    } else {
      sections = [
        {
          id: "default-section",
          title: "Course Lessons",
          lessons: payload as LessonItem[],
        },
      ];
    }
  } else if (payload && typeof payload === "object") {
    if (typeof payload.title === "string") courseTitle = payload.title;
    if (
      payload.course &&
      typeof payload.course === "object" &&
      typeof (payload.course as Record<string, unknown>).title === "string"
    ) {
      courseTitle = (payload.course as Record<string, unknown>).title as string;
    }

    if (Array.isArray(payload.sections)) {
      sections = payload.sections as CourseSection[];
    } else if (Array.isArray(payload.items)) {
      const first = payload.items[0] as Record<string, unknown> | undefined;
      if (first && Array.isArray(first.lessons)) {
        sections = payload.items as CourseSection[];
      } else {
        sections = [
          {
            id: "default-section",
            title: "Course Lessons",
            lessons: payload.items as LessonItem[],
          },
        ];
      }
    } else if (Array.isArray(payload.lessons)) {
      sections = [
        {
          id: "default-section",
          title: "Course Lessons",
          lessons: payload.lessons as LessonItem[],
        },
      ];
    }
  }

  const completedSet = new Set<string>();
  for (const sec of sections) {
    for (const lesson of sec.lessons ?? []) {
      const id = getEntityId(lesson);
      if (id && (lesson.isCompleted || lesson.completed)) {
        completedSet.add(id);
      }
    }
  }

  if (rawProgressRes && typeof rawProgressRes === "object") {
    const p = rawProgressRes as Record<string, unknown>;
    if (Array.isArray(p.completedLessonIds)) {
      for (const id of p.completedLessonIds) {
        if (typeof id === "string") completedSet.add(id);
      }
    }
    if (Array.isArray(p.lessons)) {
      for (const item of p.lessons as Array<Record<string, unknown>>) {
        const id = getEntityId(item) || String(item.lessonId ?? "");
        if (id && (item.isCompleted || item.completed)) {
          completedSet.add(id);
        }
      }
    }
  }

  return {
    courseTitle,
    sections,
    completedIds: Array.from(completedSet),
  };
}

function toEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function CoursePlayer({ courseId }: { courseId: string }) {
  const router = useRouter();
  const { user, isPending } = useAuth();

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [localCompleted, setLocalCompleted] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  const fetcher = useCallback(async () => {
    const [lessonsRes, progressRes] = await Promise.all([
      courseService.getEnrolledCourseLessons(courseId),
      courseService.getCourseProgress(courseId).catch(() => null),
    ]);
    return extractPlayerData(lessonsRes, progressRes);
  }, [courseId]);

  const {
    data: { courseTitle, sections, completedIds },
    loading,
    error,
    reload,
  } = useAsyncData<CoursePlayerData>(
    fetcher,
    { courseTitle: "Course Player", sections: [], completedIds: [] },
    "Unable to load course lessons. Make sure you are enrolled.",
  );

  const completedSet = useMemo(
    () => localCompleted ?? new Set(completedIds),
    [localCompleted, completedIds],
  );

  const flatLessons = useMemo(() => {
    const list: Array<{ lesson: LessonItem; sectionTitle: string }> = [];
    for (const sec of sections) {
      for (const lesson of sec.lessons ?? []) {
        list.push({ lesson, sectionTitle: sec.title });
      }
    }
    return list;
  }, [sections]);

  const activeIndex = useMemo(() => {
    if (flatLessons.length === 0) return -1;
    if (!selectedLessonId) return 0;
    const found = flatLessons.findIndex(
      ({ lesson }) => getEntityId(lesson) === selectedLessonId,
    );
    return found >= 0 ? found : 0;
  }, [flatLessons, selectedLessonId]);

  const activeEntry = activeIndex >= 0 ? flatLessons[activeIndex] : null;
  const activeLesson = activeEntry?.lesson ?? null;
  const activeLessonId = activeLesson ? getEntityId(activeLesson) : "";
  const isActiveCompleted = activeLessonId
    ? completedSet.has(activeLessonId)
    : false;

  const progressPct =
    flatLessons.length > 0
      ? Math.round((completedSet.size / flatLessons.length) * 100)
      : 0;

  const handleToggleProgress = async (lessonId: string, nextCompleted: boolean) => {
    if (!lessonId) return;
    setTogglingId(lessonId);
    try {
      await courseService.updateLessonProgress(lessonId, nextCompleted);
      setLocalCompleted((prev) => {
        const next = new Set(prev ?? completedIds);
        if (nextCompleted) next.add(lessonId);
        else next.delete(lessonId);
        return next;
      });
      toast.success(
        nextCompleted ? "Lesson marked as completed" : "Lesson marked incomplete",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update progress",
      );
    } finally {
      setTogglingId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-4" />
        <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-8" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mx-auto max-w-lg border bg-white py-10 text-center shadow-xs">
        <CardContent className="space-y-4">
          <p className="text-sm font-medium text-destructive">{error}</p>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={reload}>
              Retry
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard?tab=enrollments" />}
            >
              Back to Enrollments
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const embedUrl = activeLesson?.videoUrl
    ? toEmbedUrl(activeLesson.videoUrl)
    : null;

  return (
    <div className="space-y-6">
      {/* Top Progress Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/dashboard?tab=enrollments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Enrollments
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {courseTitle}
          </h1>
        </div>

        <div className="w-full max-w-xs space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Course Progress</span>
            <span>
              {completedSet.size}/{flatLessons.length} ({progressPct}%)
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {flatLessons.length === 0 ? (
        <Card className="border bg-white py-12 text-center shadow-xs">
          <CardContent className="space-y-2">
            <BookOpen className="mx-auto h-9 w-9 text-muted-foreground" />
            <h2 className="text-base font-semibold text-slate-900">
              No lessons available yet
            </h2>
            <p className="text-sm text-muted-foreground">
              The instructor has not added lessons to this course yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Curriculum Sidebar */}
          <Card className="border border-border/80 bg-white shadow-xs lg:col-span-4">
            <CardHeader className="border-b pb-3">
              <CardTitle className="text-base">Course Content</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
              {sections.map((section, sIdx) => (
                <div
                  key={getItemKey(section, sIdx, "section")}
                  className="space-y-1.5"
                >
                  <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {sIdx + 1}. {section.title}
                  </p>
                  <div className="space-y-1">
                    {(section.lessons ?? []).map((lesson, lIdx) => {
                      const lId = getEntityId(lesson);
                      const isDone = lId ? completedSet.has(lId) : false;
                      const isCurrent = lId === activeLessonId;

                      return (
                        <button
                          key={getItemKey(lesson, lIdx, "lesson")}
                          type="button"
                          onClick={() => setSelectedLessonId(lId)}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                            isCurrent
                              ? "bg-indigo-50 font-semibold text-indigo-700"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          ) : isCurrent ? (
                            <PlayCircle className="h-4 w-4 shrink-0 text-indigo-600" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <span className="flex-1 truncate">{lesson.title}</span>
                          {lesson.duration ? (
                            <span className="text-xs text-muted-foreground">
                              {lesson.duration}m
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Main Lesson Viewer */}
          <Card className="border border-border/80 bg-white shadow-xs lg:col-span-8">
            <CardContent className="space-y-6 p-6">
              {activeLesson && (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                    <div>
                      <p className="text-xs font-medium text-indigo-600">
                        {activeEntry?.sectionTitle}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">
                        {activeLesson.title}
                      </h2>
                    </div>

                    <Button
                      size="sm"
                      disabled={togglingId === activeLessonId}
                      variant={isActiveCompleted ? "outline" : "default"}
                      className={
                        isActiveCompleted
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }
                      onClick={() =>
                        handleToggleProgress(activeLessonId, !isActiveCompleted)
                      }
                    >
                      {togglingId === activeLessonId ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      {isActiveCompleted ? "Completed" : "Mark as Completed"}
                    </Button>
                  </div>

                  {/* Video / Media */}
                  {activeLesson.videoUrl && (
                    <div className="overflow-hidden rounded-2xl bg-slate-950">
                      {embedUrl ? (
                        <iframe
                          src={embedUrl}
                          title={activeLesson.title}
                          allowFullScreen
                          className="aspect-video w-full"
                        />
                      ) : (
                        <video
                          src={activeLesson.videoUrl}
                          controls
                          className="aspect-video w-full"
                        />
                      )}
                    </div>
                  )}

                  {/* Lesson Content */}
                  <div className="prose prose-slate max-w-none text-sm leading-7 text-slate-700">
                    {activeLesson.content || activeLesson.description ? (
                      <p className="whitespace-pre-line">
                        {activeLesson.content ?? activeLesson.description}
                      </p>
                    ) : !activeLesson.videoUrl ? (
                      <p className="text-muted-foreground">
                        No text content provided for this lesson.
                      </p>
                    ) : null}
                  </div>

                  {/* Prev / Next Navigation */}
                  <div className="flex items-center justify-between border-t pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={activeIndex <= 0}
                      onClick={() => {
                        const prev = flatLessons[activeIndex - 1];
                        if (prev) setSelectedLessonId(getEntityId(prev.lesson));
                      }}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Previous Lesson
                    </Button>

                    <Button
                      size="sm"
                      disabled={activeIndex >= flatLessons.length - 1}
                      onClick={() => {
                        const next = flatLessons[activeIndex + 1];
                        if (next) setSelectedLessonId(getEntityId(next.lesson));
                      }}
                      className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      Next Lesson
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
