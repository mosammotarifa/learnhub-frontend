"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  ListChecks,
  RotateCcw,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import type { Category, Course } from "@/types/course.type";
import type { UserProfile } from "@/types/profile.type";

import {
  AddCourseDialog,
  CourseFormDialog,
} from "@/components/courses/AddCourseDialog";
import {
  DashboardListToolbar,
  DashboardPagination,
  paginateItems,
} from "@/components/dashboard/topics/DashboardTableControls";
import {
  TopicEmptyState,
  TopicErrorState,
  TopicLoadingSkeleton,
} from "@/components/dashboard/topics/TopicState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const STATUS_BADGE_STYLES: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  approved: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/80",
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
  rejected: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
  archived: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  draft: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
};

export function TeacherCoursesTopic({ user }: { user: UserProfile }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(async () => {
    const [myRes, categories] = await Promise.all([
      courseService.getMyCourses(),
      courseService.getCategories().catch(() => [] as Category[]),
    ]);
    return { courses: myRes.items, categories };
  }, []);

  const {
    data: { courses, categories },
    loading,
    error,
    reload,
  } = useAsyncData<{ courses: Course[]; categories: Category[] }>(
    fetcher,
    { courses: [], categories: [] },
    "Failed to load your courses.",
  );

  const statusCounts = useMemo(() => {
    const counts = {
      all: courses.length,
      draft: 0,
      pending: 0,
      approved: 0,
      published: 0,
      rejected: 0,
    };
    for (const c of courses) {
      const s = (c.status ?? "draft").toLowerCase();
      if (s in counts && s !== "all") {
        counts[s as keyof typeof counts] += 1;
      }
    }
    return counts;
  }, [courses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.subtitle ?? "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        (c.status ?? "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [courses, search, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    6,
  );

  const handleAction = async (label: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      toast.success(label);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Quick Status Chips */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-800">
            Create courses, build sections &amp; lessons, and track approval
            status.
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
              Total: {statusCounts.all}
            </span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700">
              Draft: {statusCounts.draft}
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
              Pending: {statusCounts.pending}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
              Published: {statusCounts.published}
            </span>
          </div>
        </div>

        <AddCourseDialog
          user={user}
          categories={categories}
          onCreated={reload}
        />
      </div>

      {courses.length > 0 && (
        <DashboardListToolbar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search your courses..."
          filterValue={statusFilter}
          onFilterChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          filterOptions={[
            { label: "All Statuses", value: "all" },
            { label: "Draft", value: "draft" },
            { label: "Pending", value: "pending" },
            { label: "Approved", value: "approved" },
            { label: "Published", value: "published" },
            { label: "Rejected", value: "rejected" },
            { label: "Archived", value: "archived" },
          ]}
          totalCount={filtered.length}
        />
      )}

      {loading ? (
        <TopicLoadingSkeleton />
      ) : error ? (
        <TopicErrorState message={error} onRetry={reload} />
      ) : courses.length === 0 ? (
        <TopicEmptyState
          title="You have not created any courses yet"
          description="Click Add Course above to create your first course draft."
        />
      ) : pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching courses"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="space-y-4">
          {pagedItems.map((course, index) => {
            const courseId = getEntityId(course);
            const statusKey = (course.status ?? "draft").toLowerCase();
            const badgeStyle =
              STATUS_BADGE_STYLES[statusKey] ?? STATUS_BADGE_STYLES.draft;

            return (
              <Card
                key={getItemKey(course, index, "teacher-course")}
                className="overflow-hidden border border-border/80 bg-white py-0 shadow-xs transition-shadow hover:shadow-sm"
              >
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {/* Thumbnail */}
                    <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:h-28 sm:w-44">
                      {course.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 text-indigo-300">
                          <BookOpen className="h-7 w-7 opacity-80" />
                        </div>
                      )}
                    </div>

                    {/* Course Info */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-base font-semibold leading-snug text-slate-900">
                            {course.title}
                          </h3>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
                          >
                            {statusKey}
                          </span>
                        </div>

                        {course.subtitle && (
                          <p className="line-clamp-1 text-xs text-muted-foreground">
                            {course.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="font-semibold text-slate-900">
                          {Number(course.price) === 0
                            ? "Free"
                            : `$${Number(course.price).toFixed(2)}`}
                        </span>
                        {course.level && (
                          <span className="capitalize">{course.level}</span>
                        )}
                        {course.language && (
                          <span className="inline-flex items-center gap-1">
                            <Globe className="h-3 w-3 text-muted-foreground" />
                            {course.language}
                          </span>
                        )}
                        {course.duration ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            {course.duration} mins
                          </span>
                        ) : null}
                      </div>

                      {statusKey === "rejected" && course.rejectionReason && (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
                          <span className="font-semibold">
                            Rejection reason:
                          </span>{" "}
                          {course.rejectionReason}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Clean Action Footer */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <CourseFormDialog
                        user={user}
                        categories={categories}
                        course={course}
                        onSaved={reload}
                      />

                      {courseId && (
                        <Button
                          size="sm"
                          variant="outline"
                          nativeButton={false}
                          render={
                            <Link href={`/dashboard/courses/${courseId}`} />
                          }
                        >
                          <ListChecks className="h-3.5 w-3.5" />
                          Curriculum
                        </Button>
                      )}

                      {course.slug && (
                        <Button
                          size="sm"
                          variant="outline"
                          nativeButton={false}
                          render={<Link href={`/courses/${course.slug}`} />}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Preview
                        </Button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(statusKey === "draft" || statusKey === "rejected") && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleAction("Submitted for review", () =>
                              courseService.submitCourse(courseId),
                            )
                          }
                          className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Submit for Review
                        </Button>
                      )}

                      {statusKey === "approved" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleAction("Course published", () =>
                              courseService.publishCourse(courseId),
                            )
                          }
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Publish
                        </Button>
                      )}

                      {statusKey === "published" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleAction("Course archived", () =>
                              courseService.archiveCourse(courseId),
                            )
                          }
                        >
                          <Archive className="h-3.5 w-3.5" />
                          Archive
                        </Button>
                      )}

                      {course.isDeleted ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleAction("Course restored", () =>
                              courseService.restoreCourse(courseId),
                            )
                          }
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if (confirm(`Delete "${course.title}"?`)) {
                              handleAction("Course deleted", () =>
                                courseService.deleteCourse(courseId),
                              );
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <DashboardPagination
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
