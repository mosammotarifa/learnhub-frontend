"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  PlayCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api-client";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import {
  extractApplicationFromOverview,
  getStoredTeacherApplication,
  normalizeTeacherApplication,
  saveStoredTeacherApplication,
  type StoredTeacherApplication,
} from "@/lib/teacher-application-storage";
import { dashboardService } from "@/services/dashboard.service";
import { parseExpertiseList } from "@/validations/teacher-profile.validation";
import type { Course } from "@/types/course.type";
import type { UserProfile } from "@/types/profile.type";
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

  const fetcher = useCallback(async () => {
    const enrollRes = await dashboardService.getMyEnrollments();
    if (enrollRes.items.length > 0) {
      return { items: enrollRes.items, orders: [] as OrderItem[] };
    }
    const ordersRes = await dashboardService.getMyOrders().catch(() => null);
    return {
      items: enrollRes.items,
      orders: ordersRes?.items ?? [],
    };
  }, []);

  const {
    data: { items, orders },
    loading,
    error,
    reload,
  } = useAsyncData<{ items: EnrollmentItem[]; orders: OrderItem[] }>(
    fetcher,
    { items: [], orders: [] },
    "Failed to load enrollments.",
  );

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
    const latestOrder = orders[0];
    return (
      <div className="space-y-4">
        <TopicEmptyState
          title="No enrollments yet"
          description="Explore our catalog to enroll in your first course, or refresh if you just completed checkout."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={reload}
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Enrollments
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/courses" />}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Browse Courses
              </Button>
            </div>
          }
        />

        {orders.length > 0 && (
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
            <p className="font-semibold">
              {orders.length} course {orders.length === 1 ? "order" : "orders"}{" "}
              found (latest status:{" "}
              <span className="capitalize">
                {latestOrder?.status ?? "pending"}
              </span>
              )
            </p>
            <p className="mt-1 text-amber-800">
              Enrollments are created on the backend after Stripe confirms your
              checkout webhook (<code>/api/v1/stripe/webhook</code>). If you
              just paid in local development, make sure Stripe webhook forwarding
              is active on your backend and click{" "}
              <strong>Refresh Enrollments</strong>.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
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
              { label: "Enrolled", value: "enrolled" },
              { label: "Completed", value: "completed" },
            ]}
            totalCount={filtered.length}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={reload}
          className="shrink-0 bg-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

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
                className="overflow-hidden border bg-white pt-0 shadow-xs"
              >
                {item.course?.thumbnail && (
                  <div className="h-36 w-full overflow-hidden bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.course.thumbnail}
                      alt={item.course?.title ?? "Enrolled Course"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {item.course?.title ?? "Enrolled Course"}
                    </h3>
                    {item.status && (
                      <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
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

function ApplicationDetailsSummary({
  application,
}: {
  application: StoredTeacherApplication;
}) {
  const hasDetails =
    application.expertise.length > 0 ||
    application.qualifications.length > 0 ||
    application.bio.length > 0;

  if (!hasDetails) {
    return null;
  }

  const submittedDate = application.submittedAt
    ? new Date(application.submittedAt)
    : null;
  const formattedDate =
    submittedDate && !Number.isNaN(submittedDate.getTime())
      ? submittedDate.toLocaleDateString()
      : null;

  return (
    <div className="space-y-4 rounded-xl border border-border/80 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Submitted Application Details
        </p>
        {formattedDate && (
          <span className="text-xs text-muted-foreground">
            Submitted on {formattedDate}
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {application.expertise.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Expertise</p>
            <div className="flex flex-wrap gap-1.5">
              {application.expertise.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200/70"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            Experience
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {application.experienceYears}{" "}
            {application.experienceYears === 1 ? "year" : "years"}
          </p>
        </div>
      </div>

      {application.qualifications && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            Qualifications
          </p>
          <p className="text-sm text-slate-800">{application.qualifications}</p>
        </div>
      )}

      {application.bio && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            Teaching Bio
          </p>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {application.bio}
          </p>
        </div>
      )}
    </div>
  );
}

export function StudentApplyTeacherTopic({
  user,
}: {
  user?: UserProfile | null;
}) {
  const router = useRouter();
  const { user: authUser, refetch } = useAuth();
  const currentUser = user ?? authUser;

  const [expertiseText, setExpertiseText] = useState("");
  const [experienceYears, setExperienceYears] = useState("1");
  const [qualifications, setQualifications] = useState("");
  const [bio, setBio] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [allowReapply, setAllowReapply] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const loadApplication = useCallback(async () => {
    const stored = getStoredTeacherApplication(currentUser);
    if (currentUser?.role === "student") {
      try {
        const overview = await dashboardService.getOverview("student");
        const fromServer = extractApplicationFromOverview(overview);
        if (fromServer) {
          const merged: StoredTeacherApplication = {
            ...stored,
            ...fromServer,
            expertise:
              fromServer.expertise.length > 0
                ? fromServer.expertise
                : (stored?.expertise ?? []),
            experienceYears:
              fromServer.experienceYears > 0 || !stored
                ? fromServer.experienceYears
                : stored.experienceYears,
            qualifications:
              fromServer.qualifications || stored?.qualifications || "",
            bio: fromServer.bio || stored?.bio || "",
          };
          saveStoredTeacherApplication(currentUser, merged);
          return merged;
        }
      } catch {
        // Keep locally saved application if student overview has no application metadata.
      }
    }
    return stored;
  }, [currentUser]);

  const {
    data: application,
    setData: setApplication,
    loading: loadingApplication,
    reload,
  } = useAsyncData<StoredTeacherApplication | null>(
    loadApplication,
    null,
    "Unable to load application status.",
  );

  const parsedExpertise = parseExpertiseList(expertiseText);
  const bioLength = bio.trim().length;
  const qualificationsLength = qualifications.trim().length;

  const handleRefreshStatus = async () => {
    setCheckingStatus(true);
    try {
      await refetch();
      reload();
      router.refresh();
      toast.success("Application status refreshed.");
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleStartReapply = () => {
    if (application) {
      setExpertiseText(application.expertise.join(", "));
      setExperienceYears(String(application.experienceYears ?? 1));
      setQualifications(application.qualifications);
      setBio(application.bio);
    }
    setServerError(null);
    setAllowReapply(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (parsedExpertise.length === 0) {
      setServerError("Please add at least 1 area of expertise.");
      return;
    }
    if (parsedExpertise.length > 10) {
      setServerError("You can add up to 10 expertise areas.");
      return;
    }
    if (qualificationsLength < 10) {
      setServerError("Qualifications must be at least 10 characters.");
      return;
    }
    if (bioLength < 30) {
      setServerError("Bio must be at least 30 characters.");
      return;
    }

    const payload = {
      bio: bio.trim(),
      expertise: parsedExpertise,
      experienceYears: Number(experienceYears) || 0,
      qualifications: qualifications.trim(),
    };

    setIsSubmitting(true);
    try {
      const res = await dashboardService.submitTeacherApplication(payload);
      const saved =
        normalizeTeacherApplication(res.data, {
          ...payload,
          status: "pending",
          submittedAt: new Date().toISOString(),
        }) ?? {
          ...payload,
          status: "pending",
          submittedAt: new Date().toISOString(),
        };

      saveStoredTeacherApplication(currentUser, saved);
      setApplication(saved);
      setAllowReapply(false);
      toast.success(
        res.message || "Teacher application submitted for admin approval!",
      );
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        const msg = err.errors?.length
          ? `${err.message}: ${err.errors.map((x) => x.message).join(", ")}`
          : err.message;

        if (
          /already.*(pending|applied|application|submitted|teacher)/i.test(
            msg,
          ) ||
          /pending.*application/i.test(msg)
        ) {
          const pendingRecord: StoredTeacherApplication = {
            ...payload,
            status: "pending",
            submittedAt: new Date().toISOString(),
          };
          saveStoredTeacherApplication(currentUser, pendingRecord);
          setApplication(pendingRecord);
          setAllowReapply(false);
          toast.info(msg);
          router.refresh();
          return;
        }

        setServerError(msg);
        toast.error(msg);
      } else {
        const msg = "Unable to submit application.";
        setServerError(msg);
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingApplication) {
    return <TopicLoadingSkeleton />;
  }

  const normalizedStatus = (application?.status ?? "").toLowerCase();
  const isApprovedTeacher =
    currentUser?.role === "teacher" || normalizedStatus === "approved";

  if (isApprovedTeacher) {
    return (
      <Card className="border border-border/80 bg-white shadow-xs">
        <CardHeader className="border-b border-border/60 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Teacher Application Approved
            </CardTitle>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approved
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Your instructor account is active. You do not need to submit another
            teacher application.
          </p>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-900">
            You are already approved as a Teacher on LearnHub. Set up your
            public Teacher Profile or start building your courses.
          </div>

          {application && (
            <ApplicationDetailsSummary application={application} />
          )}

          <div className="flex flex-wrap gap-2.5 border-t border-border/60 pt-4">
            {currentUser?.role === "teacher" ? (
              <>
                <Button
                  nativeButton={false}
                  render={<Link href="/dashboard?tab=teacher-profile" />}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Open Teacher Profile
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/dashboard?tab=my-courses" />}
                >
                  Manage My Courses
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={handleRefreshStatus}
                disabled={checkingStatus}
              >
                {checkingStatus ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Refreshing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Refresh Account Role
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (application && normalizedStatus !== "rejected") {
    return (
      <Card className="border border-border/80 bg-white shadow-xs">
        <CardHeader className="border-b border-border/60 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Teacher Application Status
            </CardTitle>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/80">
              <Clock className="h-3.5 w-3.5" />
              Pending Admin Approval
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            You have already submitted your teacher application. Please wait for
            an admin to review your request.
          </p>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-xs leading-relaxed text-amber-900">
            <p className="font-semibold">Application under review</p>
            <p className="mt-1 text-amber-800">
              Duplicate applications are disabled while your request is pending.
              Once approved by an admin, your account upgrades to Teacher so you
              can create your public Teacher Profile and publish courses.
            </p>
          </div>

          <ApplicationDetailsSummary application={application} />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <p className="text-xs text-muted-foreground">
              Already reviewed by an admin? Refresh to sync your updated role.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={handleRefreshStatus}
              disabled={checkingStatus}
            >
              {checkingStatus ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Check Status
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (application && normalizedStatus === "rejected" && !allowReapply) {
    const reason = application.reviewNote || application.rejectionReason;
    return (
      <Card className="border border-border/80 bg-white shadow-xs">
        <CardHeader className="border-b border-border/60 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Teacher Application Reviewed
            </CardTitle>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200/80">
              <AlertCircle className="h-3.5 w-3.5" />
              Rejected
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Your previous application was not approved. You can update your
            details and submit a revised application.
          </p>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          {reason && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
              <span className="font-semibold">Admin feedback:</span> {reason}
            </div>
          )}

          <ApplicationDetailsSummary application={application} />

          <div className="flex justify-end border-t border-border/60 pt-4">
            <Button
              type="button"
              onClick={handleStartReapply}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Update & Re-apply
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border/80 bg-white shadow-xs">
      <CardHeader className="border-b border-border/60 pb-4">
        <CardTitle className="text-base font-semibold text-slate-900">
          Apply to Become an Instructor
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Share your expertise and teaching background. Once approved by an
          admin, you can create your public Teacher Profile and publish courses.
        </p>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
            >
              {serverError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="teacher-expertise">
                  Expertise (comma separated)
                </Label>
                <span
                  className={`text-[11px] ${
                    parsedExpertise.length > 10
                      ? "font-medium text-destructive"
                      : "text-muted-foreground"
                  }`}
                >
                  {parsedExpertise.length}/10
                </span>
              </div>
              <Input
                id="teacher-expertise"
                required
                placeholder="React, TypeScript, Node.js"
                value={expertiseText}
                onChange={(e) => setExpertiseText(e.target.value)}
              />
              {parsedExpertise.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedExpertise.slice(0, 10).map((item, idx) => (
                    <span
                      key={`${item}-${idx}`}
                      className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="teacher-experienceYears">
                Years of experience
              </Label>
              <Input
                id="teacher-experienceYears"
                type="number"
                min="0"
                required
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="teacher-qualifications">Qualifications</Label>
              <span
                className={`text-xs font-medium ${
                  qualificationsLength >= 10
                    ? "text-emerald-600"
                    : "text-slate-400"
                }`}
              >
                {qualificationsLength}/10 min characters
              </span>
            </div>
            <Input
              id="teacher-qualifications"
              required
              minLength={10}
              placeholder="e.g. B.Sc. in Computer Science, 4+ years industry experience"
              value={qualifications}
              onChange={(e) => setQualifications(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="teacher-bio">Teaching bio</Label>
              <span
                className={`text-[11px] ${
                  bioLength >= 30
                    ? "font-medium text-emerald-600"
                    : "text-muted-foreground"
                }`}
              >
                {bioLength}/30 min characters
              </span>
            </div>
            <textarea
              id="teacher-bio"
              rows={4}
              required
              placeholder="Tell us about your teaching experience, projects, and the courses you want to teach (at least 30 characters)..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <div className="flex justify-end border-t border-border/60 pt-4">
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
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
