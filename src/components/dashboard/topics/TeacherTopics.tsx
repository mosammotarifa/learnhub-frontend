"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  CheckCircle2,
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesQuery = !q || c.title.toLowerCase().includes(q);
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Edit courses, manage sections &amp; lessons, or publish drafts.
        </p>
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
        <div className="space-y-3">
          {pagedItems.map((course, index) => {
            const courseId = getEntityId(course) || course.id;

            return (
              <Card
                key={getItemKey(course, index, "teacher-course")}
                className="border bg-white shadow-xs"
              >
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {course.title}
                      </h3>
                      {course.status && (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                          {course.status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {Number(course.price) === 0
                        ? "Free"
                        : `$${Number(course.price).toFixed(2)}`}{" "}
                      {course.level ? `• ${course.level}` : ""}
                    </p>
                  </div>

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
                        Preview
                      </Button>
                    )}

                    {course.status === "draft" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleAction("Submitted for review", () =>
                            courseService.submitCourse(courseId),
                          )
                        }
                      >
                        <Send className="h-3.5 w-3.5" />
                        Submit
                      </Button>
                    )}

                    {course.status !== "published" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleAction("Course published", () =>
                            courseService.publishCourse(courseId),
                          )
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Publish
                      </Button>
                    )}

                    {course.status !== "archived" && (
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
