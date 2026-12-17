"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { useAuth } from "@/hooks/use-auth";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import { dashboardService } from "@/services/dashboard.service";
import type { PaginationMeta } from "@/types/api.type";
import type { Category, Course, CourseQueryParams } from "@/types/course.type";

import { AddCourseDialog } from "@/components/courses/AddCourseDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const PAGE_SIZE = 9;

export function CoursesCatalog() {
  const { user } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [level, setLevel] = useState("all");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">("all");
  const [sort, setSort] = useState<NonNullable<CourseQueryParams["sort"]>>("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    courseService
      .getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (user?.role === "student") {
      dashboardService
        .getMyWishlist()
        .then((res) => {
          const ids = new Set(
            res.items.map((item) => item.courseId || item.course?.id || "").filter(Boolean),
          );
          setWishlistIds(ids);
        })
        .catch(() => {});
    }
  }, [user?.role]);

  const fetchCoursesQuery = useCallback(
    () =>
      courseService.getPublishedCourses({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch,
        categoryId: categoryId || undefined,
        level,
        priceType,
        sort,
      }),
    [page, debouncedSearch, categoryId, level, priceType, sort],
  );

  const {
    data: { items: courses, pagination },
    loading: isLoading,
    error: loadError,
    reload: fetchCourses,
  } = useAsyncData(
    fetchCoursesQuery,
    {
      items: [] as Course[],
      pagination: {
        page: 1,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 1,
      } as PaginationMeta,
    },
    "Unable to load courses right now.",
  );

  // Client-side safety filter/sort in case backend returns un-filtered subset
  const displayedCourses = useMemo(() => {
    let list = [...courses];

    if (level !== "all") {
      list = list.filter(
        (c) => !c.level || c.level.toLowerCase() === level.toLowerCase(),
      );
    }
    if (priceType === "free") {
      list = list.filter((c) => Number(c.price) === 0);
    } else if (priceType === "paid") {
      list = list.filter((c) => Number(c.price) > 0);
    }

    if (sort === "price_asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "price_desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "title_asc") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }, [courses, level, priceType, sort]);

  const handleToggleWishlist = async (courseId: string) => {
    if (!user) {
      toast.error("Please sign in to save courses to your wishlist.");
      return;
    }
    if (user.role !== "student") {
      toast.info("Wishlist is available for student accounts.");
      return;
    }

    const isWishlisted = wishlistIds.has(courseId);
    try {
      if (isWishlisted) {
        await dashboardService.removeFromWishlist(courseId);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(courseId);
          return next;
        });
        toast.success("Removed from wishlist");
      } else {
        await dashboardService.addToWishlist(courseId);
        setWishlistIds((prev) => new Set(prev).add(courseId));
        toast.success("Saved to wishlist");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update wishlist",
      );
    }
  };

  const hasActiveFilters =
    Boolean(searchInput) ||
    Boolean(categoryId) ||
    level !== "all" ||
    priceType !== "all" ||
    sort !== "newest";

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setCategoryId("");
    setLevel("all");
    setPriceType("all");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 text-white shadow-lg sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              LearnHub Catalog
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Explore Courses
            </h1>
            <p className="text-sm leading-6 text-slate-300 sm:text-base">
              Search, filter, and discover expert-led courses across software
              engineering, design, data, and more.
            </p>
          </div>

          <div className="shrink-0">
            <AddCourseDialog
              user={user}
              categories={categories}
              onCreated={fetchCourses}
            />
          </div>
        </div>
      </section>

      {/* Search, Filter & Sort Toolbar */}
      <section className="rounded-2xl border border-border/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-3">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses by title or topic..."
              aria-label="Search courses"
              className="h-10 bg-slate-50/70 pl-9.5 focus-visible:bg-white"
            />
          </div>

          {/* Filter: Category */}
          <div className="md:col-span-3">
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="h-10 w-full rounded-lg border border-input bg-slate-50/70 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">All Categories</option>
              {categories.map((cat, idx) => {
                const cId = getEntityId(cat);
                return (
                  <option key={getItemKey(cat, idx, "cat")} value={cId}>
                    {cat.name}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Filter: Level */}
          <div className="md:col-span-2">
            <select
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by level"
              className="h-10 w-full rounded-lg border border-input bg-slate-50/70 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Filter: Price */}
          <div className="md:col-span-2">
            <select
              value={priceType}
              onChange={(e) => {
                setPriceType(e.target.value as "all" | "free" | "paid");
                setPage(1);
              }}
              aria-label="Filter by price"
              className="h-10 w-full rounded-lg border border-input bg-slate-50/70 px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="all">Price: All</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as NonNullable<CourseQueryParams["sort"]>);
                setPage(1);
              }}
              aria-label="Sort courses"
              className="h-10 w-full rounded-lg border border-input bg-slate-50/70 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="title_asc">Title: A–Z</option>
            </select>
          </div>
        </div>

        {/* Filter Status Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
          <div className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              {isLoading
                ? "Loading courses..."
                : `${pagination.total || displayedCourses.length} course${
                    (pagination.total || displayedCourses.length) === 1
                      ? ""
                      : "s"
                  } found`}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Course Grid */}
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border bg-white"
            />
          ))}
        </div>
      ) : loadError ? (
        <Card className="border bg-white py-12 text-center shadow-xs">
          <CardContent className="space-y-3">
            <p className="text-sm font-medium text-destructive">{loadError}</p>
            <Button variant="outline" onClick={fetchCourses}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : displayedCourses.length === 0 ? (
        <Card className="border bg-white py-14 text-center shadow-xs">
          <CardContent className="space-y-3">
            <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/60" />
            <h2 className="text-lg font-semibold text-slate-900">
              No courses matched your filters
            </h2>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search keywords, category, or price filter.
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={resetFilters}>
                Reset filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedCourses.map((course, index) => {
            const courseId = getEntityId(course);
            const teacherId =
              course.teacherId ||
              getEntityId(course.teacher) ||
              getEntityId(course.instructor);
            const instructorName =
              course.teacher?.name ?? course.instructor?.name ?? "LearnHub Instructor";
            const isFree = Number(course.price) === 0;
            const isWishlisted = courseId ? wishlistIds.has(courseId) : false;

            return (
              <Card
                key={getItemKey(course, index, "course")}
                className="group flex flex-col overflow-hidden border border-border/80 bg-white pt-0 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* Thumbnail */}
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

                  <button
                    type="button"
                    disabled={!courseId}
                    onClick={() => handleToggleWishlist(courseId)}
                    aria-label={
                      isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                    }
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-rose-600"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isWishlisted ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                  </button>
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
                      {course.language && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                          {course.language}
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
                        {teacherId ? (
                          <Link
                            href={`/teachers/${teacherId}`}
                            className="hover:text-indigo-600 hover:underline"
                          >
                            {instructorName}
                          </Link>
                        ) : (
                          instructorName
                        )}
                        {course.duration ? ` • ${course.duration}m` : ""}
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

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <nav
          aria-label="Courses pagination"
          className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/80 bg-white px-5 py-3.5 sm:flex-row"
        >
          <p className="text-xs text-muted-foreground">
            Page <span className="font-semibold text-foreground">{page}</span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination.totalPages}
            </span>
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .slice(
                Math.max(0, page - 3),
                Math.min(pagination.totalPages, page + 2),
              )
              .map((pageNum) => (
                <Button
                  key={pageNum}
                  size="sm"
                  variant={pageNum === page ? "default" : "outline"}
                  className={
                    pageNum === page
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : ""
                  }
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </Button>
              ))}

            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
