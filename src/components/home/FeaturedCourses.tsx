"use client";

import { useCallback } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Layers } from "lucide-react";

import { useAsyncData } from "@/hooks/use-async-data";
import { getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import type { Category, Course } from "@/types/course.type";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function FeaturedCourses() {
  const fetcher = useCallback(async () => {
    const [courseRes, categories] = await Promise.all([
      courseService.getPublishedCourses({ page: 1, limit: 6, sort: "newest" }),
      courseService.getCategories().catch(() => [] as Category[]),
    ]);
    return { courses: courseRes.items, categories };
  }, []);

  const {
    data: { courses, categories },
    loading,
  } = useAsyncData<{ courses: Course[]; categories: Category[] }>(
    fetcher,
    { courses: [], categories: [] },
    "Unable to load courses.",
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Categories Quick Bar */}
      {categories.length > 0 && (
        <div className="mb-12">
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Layers className="h-3.5 w-3.5" />
            Popular Categories
          </div>
          <div className="flex flex-wrap gap-2.5">
            {categories.map((cat, idx) => (
              <Link
                key={getItemKey(cat, idx, "home-cat")}
                href="/courses"
                className="rounded-full border border-border/80 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Section Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Course Catalog
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Featured Courses
          </h2>
          <p className="text-sm text-muted-foreground">
            Explore our latest published courses taught by experienced
            instructors.
          </p>
        </div>

        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/courses" />}
        >
          View All Courses
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-76 animate-pulse rounded-2xl border bg-white"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <Card className="border border-border/80 bg-white py-12 text-center shadow-xs">
          <CardContent className="space-y-3">
            <BookOpen className="mx-auto h-9 w-9 text-indigo-600/70" />
            <h3 className="text-base font-semibold text-slate-900">
              Explore the full LearnHub catalog
            </h3>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Browse, filter, search, and sort courses across topics right from
              the courses page.
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/courses" />}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Browse Courses
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const instructor =
              course.teacher?.name ??
              course.instructor?.name ??
              "LearnHub Instructor";
            const isFree = Number(course.price) === 0;

            return (
              <Card
                key={getItemKey(course, idx, "home-course")}
                className="group flex flex-col overflow-hidden border border-border/80 bg-white pt-0 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                  {course.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 text-indigo-300">
                      <BookOpen className="h-10 w-10 opacity-80" />
                    </div>
                  )}
                </div>

                <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {course.category?.name && (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                          {course.category.name}
                        </span>
                      )}
                      {course.level && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                          {course.level}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/courses/${course.slug}`}
                      className="block text-base font-semibold leading-snug text-slate-900 transition-colors hover:text-indigo-600"
                    >
                      {course.title}
                    </Link>

                    {(course.subtitle || course.description) && (
                      <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                        {course.subtitle || course.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {instructor}
                      </p>
                      <p className="text-base font-bold text-slate-900">
                        {isFree ? "Free" : `$${Number(course.price).toFixed(2)}`}
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      nativeButton={false}
                      render={<Link href={`/courses/${course.slug}`} />}
                    >
                      View Course
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
