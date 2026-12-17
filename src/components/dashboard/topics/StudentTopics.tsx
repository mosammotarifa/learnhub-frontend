"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Heart,
  Loader2,
  PlayCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { ApiError } from "@/lib/api-client";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { dashboardService } from "@/services/dashboard.service";
import type { Course } from "@/types/course.type";
import type {
  EnrollmentItem,
  OrderItem,
  PaymentItem,
  WishlistItem,
} from "@/types/dashboard.type";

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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function StudentEnrollmentsTopic() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getMyEnrollments()).items,
    [],
  );
  const {
    data: items,
    loading,
    error,
    reload,
  } = useAsyncData<EnrollmentItem[]>(fetcher, [], "Failed to load enrollments.");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const title = item.course?.title?.toLowerCase() ?? "";
      const matchesQuery = !q || title.includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        (item.status ?? "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, search, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    6,
  );

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (items.length === 0) {
    return (
      <TopicEmptyState
        title="No enrollments yet"
        description="Explore our catalog to enroll in your first course."
        action={
          <Button
            nativeButton={false}
            render={<Link href="/courses" />}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Browse Courses
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <DashboardListToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search enrolled courses..."
        filterValue={statusFilter}
        onFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Active", value: "active" },
          { label: "Completed", value: "completed" },
        ]}
        totalCount={filtered.length}
      />

      {pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching enrollments"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {pagedItems.map((item, index) => {
            const targetCourseId =
              item.courseId || getEntityId(item.course) || "";

            return (
              <Card
                key={getItemKey(item, index, "enrollment")}
                className="border bg-white shadow-xs"
              >
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {item.course?.title ?? "Enrolled Course"}
                    </h3>
                    {item.status && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                        {item.status}
                      </span>
                    )}
                  </div>
                  {typeof item.progress === "number" && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Progress</span>
                        <span>{item.progress}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-600"
                          style={{
                            width: `${Math.min(100, Math.max(0, item.progress))}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {targetCourseId && (
                      <Button
                        size="sm"
                        nativeButton={false}
                        render={<Link href={`/learn/${targetCourseId}`} />}
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Continue Learning
                      </Button>
                    )}
                    {item.course?.slug && (
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={<Link href={`/courses/${item.course.slug}`} />}
                      >
                        Course Info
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

export function StudentWishlistTopic() {
  const fetcher = useCallback(
    async () => (await dashboardService.getMyWishlist()).items,
    [],
  );
  const {
    data: items,
    setData: setItems,
    loading,
    error,
    reload,
  } = useAsyncData<WishlistItem[]>(fetcher, [], "Failed to load wishlist.");

  const [removingId, setRemovingId] = useState<string | null>(null);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const handleRemove = async (courseId: string) => {
    if (!courseId) return;
    setRemovingId(courseId);
    try {
      await dashboardService.removeFromWishlist(courseId);
      setItems((prev) =>
        prev.filter(
          (item) =>
            (item.courseId || getEntityId(item.course) || getEntityId(item)) !==
            courseId,
        ),
      );
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  };

  const handleEnroll = async (courseId: string) => {
    if (!courseId) return;
    setEnrollingId(courseId);
    try {
      const res = await dashboardService.createCheckoutSession(courseId);
      const url = res.data?.url ?? res.data?.checkoutUrl;
      if (url) {
        window.location.href = url;
        return;
      }
      toast.success(res.message || "Enrollment started!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to start checkout.",
      );
    } finally {
      setEnrollingId(null);
    }
  };

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (items.length === 0) {
    return (
      <TopicEmptyState
        title="Your wishlist is empty"
        description="Save courses from the catalog so you can find them quickly later."
        action={
          <Button
            nativeButton={false}
            render={<Link href="/courses" />}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Explore Courses
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-white px-5 py-3.5 shadow-2xs">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
          <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
          <span>
            {items.length} saved {items.length === 1 ? "course" : "courses"}
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={<Link href="/courses" />}
        >
          Browse More Courses
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {items.map((item, index) => {
          const course = (item.course ?? item) as Partial<Course>;
          const targetId =
            item.courseId || getEntityId(item.course) || getEntityId(item);
          const title = course.title ?? "Saved Course";
          const instructor =
            course.teacher?.name ??
            course.instructor?.name ??
            "LearnHub Instructor";
          const hasPrice = course.price !== undefined && course.price !== null;
          const isFree = hasPrice && Number(course.price) === 0;

          return (
            <Card
              key={getItemKey(item, index, "wishlist")}
              className="group flex flex-col overflow-hidden border border-border/80 bg-white pt-0 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                {course.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={course.thumbnail}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 text-indigo-300">
                    <BookOpen className="h-9 w-9 opacity-80" />
                  </div>
                )}

                <button
                  type="button"
                  disabled={removingId === targetId || !targetId}
                  onClick={() => handleRemove(targetId)}
                  aria-label="Remove from wishlist"
                  title="Remove from wishlist"
                  className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-rose-500 shadow-xs backdrop-blur-xs transition-colors hover:bg-rose-50 disabled:opacity-50"
                >
                  {removingId === targetId ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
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
                  </div>

                  {course.slug ? (
                    <Link
                      href={`/courses/${course.slug}`}
                      className="line-clamp-2 block text-base font-semibold leading-snug text-slate-900 transition-colors hover:text-indigo-600"
                    >
                      {title}
                    </Link>
                  ) : (
                    <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">
                      {title}
                    </h3>
                  )}

                  {course.description && (
                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {course.description}
                    </p>
                  )}
                </div>

                <div className="space-y-3 border-t border-border/60 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-muted-foreground">
                      {instructor}
                    </span>
                    {hasPrice && (
                      <span className="shrink-0 text-base font-bold text-slate-900">
                        {isFree ? "Free" : `$${Number(course.price).toFixed(2)}`}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {course.slug && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        nativeButton={false}
                        render={<Link href={`/courses/${course.slug}`} />}
                      >
                        View Course
                      </Button>
                    )}
                    <Button
                      size="sm"
                      disabled={enrollingId === targetId || !targetId}
                      onClick={() => handleEnroll(targetId)}
                      className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      {enrollingId === targetId ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        "Enroll Now"
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function StudentOrdersTopic() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getMyOrders()).items,
    [],
  );
  const {
    data: items,
    loading,
    error,
    reload,
  } = useAsyncData<OrderItem[]>(fetcher, [], "Failed to load orders.");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((order) => {
      const title = order.course?.title?.toLowerCase() ?? "";
      const id = getEntityId(order).toLowerCase();
      const matchesQuery = !q || title.includes(q) || id.includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        (order.status ?? "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, search, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    8,
  );

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (items.length === 0) {
    return (
      <TopicEmptyState
        title="No orders found"
        description="Orders from course purchases will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <DashboardListToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search orders..."
        filterValue={statusFilter}
        onFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Pending", value: "pending" },
          { label: "Completed", value: "completed" },
          { label: "Paid", value: "paid" },
          { label: "Cancelled", value: "cancelled" },
        ]}
        totalCount={filtered.length}
      />

      {pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching orders"
          description="Try adjusting your search or filter."
        />
      ) : (
        <Card className="border bg-white shadow-xs">
          <CardContent className="divide-y p-0">
            {pagedItems.map((order, index) => {
              const orderId = getEntityId(order);
              return (
                <div
                  key={getItemKey(order, index, "order")}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {order.course?.title ??
                        `Order #${(orderId || String(index + 1)).slice(0, 8)}`}
                    </p>
                    {order.createdAt && (
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">
                      ${Number(order.totalAmount ?? order.amount ?? 0).toFixed(2)}
                    </span>
                    {order.status && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                        {order.status}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <DashboardPagination
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}

export function StudentPaymentsTopic() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getMyPayments()).items,
    [],
  );
  const {
    data: items,
    loading,
    error,
    reload,
  } = useAsyncData<PaymentItem[]>(fetcher, [], "Failed to load payments.");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((payment) => {
      const tx = (payment.transactionId ?? getEntityId(payment)).toLowerCase();
      const matchesQuery = !q || tx.includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        (payment.status ?? "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, search, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    8,
  );

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (items.length === 0) {
    return (
      <TopicEmptyState
        title="No payment records"
        description="Completed and pending payment transactions will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <DashboardListToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by transaction ID..."
        filterValue={statusFilter}
        onFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Succeeded", value: "succeeded" },
          { label: "Paid", value: "paid" },
          { label: "Pending", value: "pending" },
          { label: "Failed", value: "failed" },
        ]}
        totalCount={filtered.length}
      />

      {pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching payments"
          description="Try adjusting your search or filter."
        />
      ) : (
        <Card className="border bg-white shadow-xs">
          <CardContent className="divide-y p-0">
            {pagedItems.map((payment, index) => {
              const paymentId = getEntityId(payment);
              return (
                <div
                  key={getItemKey(payment, index, "payment")}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {payment.transactionId ??
                        `Payment #${(paymentId || String(index + 1)).slice(0, 8)}`}
                    </p>
                    {payment.createdAt && (
                      <p className="text-xs text-muted-foreground">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">
                      ${Number(payment.amount ?? 0).toFixed(2)}{" "}
                      {payment.currency?.toUpperCase() ?? ""}
                    </span>
                    {payment.status && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-700">
                        {payment.status}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <DashboardPagination
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}

export function StudentApplyTeacherTopic() {
  const [bio, setBio] = useState("");
  const [expertise, setExpertise] = useState("");
  const [experience, setExperience] = useState("1");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await dashboardService.submitTeacherApplication({
        bio: bio.trim(),
        expertise: expertise.trim(),
        experience: Number(experience) || 0,
      });
      toast.success(res.message || "Teacher application submitted!");
      setBio("");
      setExpertise("");
      setExperience("1");
    } catch (err) {
      if (err instanceof ApiError) {
        const msg = err.errors?.length
          ? `${err.message}: ${err.errors.map((x) => x.message).join(", ")}`
          : err.message;
        toast.error(msg);
      } else {
        toast.error("Unable to submit application.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border bg-white shadow-xs">
      <CardHeader>
        <CardTitle className="text-base">
          Apply to Become an Instructor
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="teacher-expertise">Area of expertise</Label>
            <Input
              id="teacher-expertise"
              required
              placeholder="e.g. Full-Stack Web Development, Data Science"
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="teacher-experience">Years of experience</Label>
            <Input
              id="teacher-experience"
              type="number"
              min="0"
              required
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="teacher-bio">Teaching bio</Label>
            <textarea
              id="teacher-bio"
              rows={4}
              required
              placeholder="Tell us about your background and what courses you want to teach..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Application"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
