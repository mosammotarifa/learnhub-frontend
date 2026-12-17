"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { ApiError } from "@/lib/api-client";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import { toSlug } from "@/validations/course.validation";
import { dashboardService } from "@/services/dashboard.service";
import type { Category, Course } from "@/types/course.type";
import type {
  AdminUserItem,
  EnrollmentItem,
  OrderItem,
  PaymentItem,
  TeacherApplicationItem,
} from "@/types/dashboard.type";
import type { UserStatus } from "@/types/profile.type";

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
import { Input } from "@/components/ui/input";

function formatTextList(value: unknown): string {
  if (Array.isArray(value)) return value.map(String).filter(Boolean).join(", ");
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

export function AdminUsersTopic() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getAdminUsers()).items,
    [],
  );
  const {
    data: users,
    loading,
    error,
    reload,
  } = useAsyncData<AdminUserItem[]>(fetcher, [], "Failed to load users.");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        (u.name ?? "").toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesStatus =
        statusFilter === "all" || (u.status ?? "active") === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    8,
  );

  const toggleStatus = async (
    userId: string,
    userName: string,
    current: UserStatus,
  ) => {
    const next: UserStatus = current === "active" ? "suspended" : "active";
    if (
      next === "suspended" &&
      !confirm(`Suspend account for ${userName || "this user"}?`)
    ) {
      return;
    }

    try {
      await dashboardService.updateAdminUserStatus(userId, next);
      toast.success(`User marked as ${next}`);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Status update failed");
    }
  };

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (users.length === 0) {
    return (
      <TopicEmptyState
        title="No users found"
        description="Registered users will appear here."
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
        searchPlaceholder="Search by name or email..."
        filterValue={roleFilter}
        onFilterChange={(v) => {
          setRoleFilter(v);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Roles", value: "all" },
          { label: "Student", value: "student" },
          { label: "Teacher", value: "teacher" },
          { label: "Admin", value: "admin" },
        ]}
        secondaryFilterValue={statusFilter}
        onSecondaryFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        secondaryFilterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Active", value: "active" },
          { label: "Suspended", value: "suspended" },
        ]}
        totalCount={filtered.length}
      />

      {pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching users"
          description="Try clearing your search or filters."
        />
      ) : (
        <Card className="border bg-white shadow-xs">
          <CardContent className="divide-y p-0">
            {pagedItems.map((u, index) => {
              const userId = getEntityId(u);
              const status: UserStatus = u.status ?? "active";

              return (
                <div
                  key={getItemKey(u, index, "user")}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {u.name ?? "Unnamed User"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {u.email}
                      {u.role ? (
                        <>
                          {" "}
                          • <span className="capitalize">{u.role}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        status === "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {status}
                    </span>
                    {u.role === "teacher" && userId && (
                      <Button
                        size="sm"
                        variant="outline"
                        nativeButton={false}
                        render={<Link href={`/teachers/${userId}`} />}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Profile
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!userId}
                      onClick={() =>
                        toggleStatus(userId, u.name ?? u.email, status)
                      }
                    >
                      {status === "active" ? "Suspend" : "Activate"}
                    </Button>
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

export function AdminApplicationsTopic() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getTeacherApplications()).items,
    [],
  );
  const {
    data: items,
    loading,
    error,
    reload,
  } = useAsyncData<TeacherApplicationItem[]>(
    fetcher,
    [],
    "Failed to load applications.",
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((app) => {
      const applicant = app.user ?? app.applicant ?? app.student;
      const name = String(applicant?.name ?? "").toLowerCase();
      const email = String(applicant?.email ?? "").toLowerCase();
      const expertise = formatTextList(app.expertise).toLowerCase();
      const matchesQuery =
        !q || name.includes(q) || email.includes(q) || expertise.includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        String(app.status ?? "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, search, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    6,
  );

  const handleReview = async (
    applicationId: string,
    status: "approved" | "rejected",
  ) => {
    let reviewNote: string | undefined;
    if (status === "rejected") {
      const note = prompt("Optional rejection reason (leave blank to skip):");
      if (note === null) return;
      if (note.trim()) reviewNote = note.trim();
    }

    try {
      await dashboardService.reviewTeacherApplication(applicationId, {
        status,
        reviewNote,
      });
      toast.success(`Application ${status}`);
      reload();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review failed");
    }
  };

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (items.length === 0) {
    return (
      <TopicEmptyState
        title="No teacher applications"
        description="Submitted instructor applications will appear here."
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
        searchPlaceholder="Search by applicant or expertise..."
        filterValue={statusFilter}
        onFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Pending", value: "pending" },
          { label: "Approved", value: "approved" },
          { label: "Rejected", value: "rejected" },
        ]}
        totalCount={filtered.length}
      />

      {pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching applications"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="space-y-3">
          {pagedItems.map((app, index) => {
            const appId = getEntityId(app);
            const applicant = app.user ?? app.applicant ?? app.student;
            const expertiseText = formatTextList(app.expertise);
            const qualificationsText = formatTextList(app.qualifications);
            const statusText = String(app.status ?? "pending").toLowerCase();

            return (
              <Card
                key={getItemKey(app, index, "application")}
                className="border bg-white shadow-xs"
              >
                <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {applicant?.name ?? applicant?.email ?? "Applicant"}
                      </p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                        {statusText}
                      </span>
                    </div>
                    {applicant?.email && applicant?.name && (
                      <p className="text-xs text-muted-foreground">
                        {applicant.email}
                      </p>
                    )}
                    {expertiseText && (
                      <p className="text-xs font-medium text-indigo-700">
                        Expertise: {expertiseText}
                      </p>
                    )}
                    {(app.experience !== undefined || qualificationsText) && (
                      <p className="text-xs text-slate-600">
                        {app.experience !== undefined
                          ? `Experience: ${app.experience} yrs`
                          : ""}
                        {app.experience !== undefined && qualificationsText
                          ? " • "
                          : ""}
                        {qualificationsText}
                      </p>
                    )}
                    {app.bio && (
                      <p className="text-xs text-muted-foreground">{app.bio}</p>
                    )}
                    {(app.rejectionReason || app.reviewNote) && (
                      <p className="text-xs text-rose-600">
                        Note: {app.rejectionReason ?? app.reviewNote}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {getEntityId(applicant) && (
                      <Button
                        size="sm"
                        variant="outline"
                        nativeButton={false}
                        render={
                          <Link href={`/teachers/${getEntityId(applicant)}`} />
                        }
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View Profile
                      </Button>
                    )}
                    {statusText === "pending" && appId && (
                      <>
                        <Button
                          size="sm"
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                          onClick={() => handleReview(appId, "approved")}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive"
                          onClick={() => handleReview(appId, "rejected")}
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </>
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

export function AdminCourseModerationTopic() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(async () => {
    const all = await courseService.getAllAdminCourses().catch(() => null);
    if (all && all.items.length > 0) return all.items;
    return (await courseService.getPendingCourses()).items;
  }, []);

  const {
    data: courses,
    loading,
    error,
    reload,
  } = useAsyncData<Course[]>(fetcher, [], "Failed to load courses.");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.teacher?.name ?? "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        (c.status ?? "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [courses, search, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    8,
  );

  const handleReview = async (
    courseId: string,
    status: "approved" | "rejected",
  ) => {
    let rejectionReason: string | undefined;
    if (status === "rejected") {
      const note = prompt("Rejection reason for the instructor:");
      if (note === null) return;
      if (note.trim()) rejectionReason = note.trim();
    }

    try {
      await courseService.reviewCourse(courseId, { status, rejectionReason });
      toast.success(`Course ${status}`);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review failed");
    }
  };

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (courses.length === 0) {
    return (
      <TopicEmptyState
        title="No courses to moderate"
        description="Pending and submitted courses will appear here."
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
        searchPlaceholder="Search by course or instructor..."
        filterValue={statusFilter}
        onFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Pending", value: "pending" },
          { label: "Approved", value: "approved" },
          { label: "Published", value: "published" },
          { label: "Draft", value: "draft" },
          { label: "Rejected", value: "rejected" },
          { label: "Archived", value: "archived" },
        ]}
        totalCount={filtered.length}
      />

      {pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching courses"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="space-y-3">
          {pagedItems.map((course, index) => {
            const courseId = getEntityId(course);
            return (
              <Card
                key={getItemKey(course, index, "course")}
                className="border bg-white shadow-xs"
              >
                <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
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
                      {course.teacher?.name ?? "Instructor"} • $
                      {Number(course.price).toFixed(2)}
                    </p>
                  </div>

                  {course.status === "pending" && courseId && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                        onClick={() => handleReview(courseId, "approved")}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        onClick={() => handleReview(courseId, "rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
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

function formatErrorMsg(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    return err.errors?.length
      ? `${err.message}: ${err.errors.map((e) => e.message).join(", ")}`
      : err.message;
  }
  return err instanceof Error ? err.message : fallback;
}

export function AdminCategoriesTopic() {
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(() => courseService.getCategories(), []);
  const {
    data: categories,
    loading,
    error,
    reload,
  } = useAsyncData<Category[]>(fetcher, [], "Failed to load categories.");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter(
      (cat) => !q || cat.name.toLowerCase().includes(q),
    );
  }, [categories, search]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    8,
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreateError(null);
    setCreating(true);
    try {
      const slugValue = (newSlug.trim() || toSlug(newName)).trim();
      await courseService.createCategory({
        name: newName.trim(),
        ...(slugValue ? { slug: slugValue } : {}),
        ...(newDescription.trim() ? { description: newDescription.trim() } : {}),
      });
      toast.success("Category created");
      setNewName("");
      setNewSlug("");
      setSlugTouched(false);
      setNewDescription("");
      reload();
    } catch (err) {
      const msg = formatErrorMsg(err, "Could not create category");
      setCreateError(msg);
      toast.error(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (catId: string) => {
    if (!editingName.trim()) return;
    try {
      await courseService.updateCategory(catId, {
        name: editingName.trim(),
        slug: toSlug(editingName.trim()),
      });
      toast.success("Category updated");
      setEditingId(null);
      reload();
    } catch (err) {
      toast.error(formatErrorMsg(err, "Could not update category"));
    }
  };

  const handleToggleStatus = async (cat: Category, catId: string) => {
    const nextStatus = cat.status === "inactive" ? "active" : "inactive";
    try {
      await courseService.updateCategoryStatus(catId, nextStatus);
      toast.success(`Category marked ${nextStatus}`);
      reload();
    } catch (err) {
      toast.error(formatErrorMsg(err, "Could not update status"));
    }
  };

  const handleRestore = async (catId: string) => {
    try {
      await courseService.restoreCategory(catId);
      toast.success("Category restored");
      reload();
    } catch (err) {
      toast.error(formatErrorMsg(err, "Could not restore category"));
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      await courseService.deleteCategory(id);
      toast.success("Category deleted");
      reload();
    } catch (err) {
      toast.error(formatErrorMsg(err, "Could not delete category"));
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-2xl border border-border/80 bg-white p-4 shadow-2xs"
      >
        {createError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {createError}
          </div>
        )}

        <div className="grid gap-2.5 sm:grid-cols-12">
          <Input
            placeholder="Category name (e.g. Web Development)"
            value={newName}
            onChange={(e) => {
              const val = e.target.value;
              setNewName(val);
              if (!slugTouched) {
                setNewSlug(toSlug(val));
              }
            }}
            className="sm:col-span-4"
          />
          <Input
            placeholder="Slug (e.g. web-development)"
            value={newSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setNewSlug(e.target.value);
            }}
            className="sm:col-span-3"
          />
          <Input
            placeholder="Description (optional)"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="sm:col-span-3"
          />
          <Button
            type="submit"
            disabled={creating || !newName.trim()}
            className="bg-indigo-600 text-white hover:bg-indigo-700 sm:col-span-2"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Add Category
          </Button>
        </div>
      </form>

      {categories.length > 0 && (
        <DashboardListToolbar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search categories..."
          totalCount={filtered.length}
        />
      )}

      {loading ? (
        <TopicLoadingSkeleton />
      ) : error ? (
        <TopicErrorState message={error} onRetry={reload} />
      ) : categories.length === 0 ? (
        <TopicEmptyState
          title="No categories yet"
          description="Add a category above to organize courses."
        />
      ) : pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching categories"
          description="Try a different search term."
        />
      ) : (
        <Card className="border bg-white shadow-xs">
          <CardContent className="divide-y p-0">
            {pagedItems.map((cat, index) => {
              const catId = getEntityId(cat);
              const isEditing = editingId === catId;

              return (
                <div
                  key={getItemKey(cat, index, "category")}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-2">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="max-w-xs"
                      />
                      <Button size="sm" onClick={() => handleUpdate(catId)}>
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-slate-900">
                          {cat.name}
                        </p>
                        {cat.status && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] capitalize text-slate-700">
                            {cat.status}
                          </span>
                        )}
                      </div>
                      {cat.slug && (
                        <p className="text-xs text-muted-foreground">
                          {cat.slug}
                        </p>
                      )}
                    </div>
                  )}

                  {!isEditing && catId && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleStatus(cat, catId)}
                      >
                        {cat.status === "inactive" ? "Activate" : "Deactivate"}
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Edit ${cat.name}`}
                        onClick={() => {
                          setEditingId(catId);
                          setEditingName(cat.name);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Restore ${cat.name}`}
                        title="Restore category"
                        onClick={() => handleRestore(catId)}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10"
                        aria-label={`Delete ${cat.name}`}
                        onClick={() => handleDelete(catId, cat.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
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

export function AdminEnrollmentsTopic() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getAllEnrollments()).items,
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
      const course = (item.course?.title ?? "").toLowerCase();
      const student = (
        item.student?.name ??
        item.student?.email ??
        ""
      ).toLowerCase();
      const matchesQuery = !q || course.includes(q) || student.includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        (item.status ?? "").toLowerCase() === statusFilter;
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
        title="No enrollments yet"
        description="Platform student enrollments will appear here."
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
        searchPlaceholder="Search course or student..."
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
          description="Try adjusting your search or filter."
        />
      ) : (
        <Card className="border bg-white shadow-xs">
          <CardContent className="divide-y p-0">
            {pagedItems.map((item, index) => (
              <div
                key={getItemKey(item, index, "enrollment")}
                className="flex flex-wrap items-center justify-between gap-2 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.course?.title ?? "Course"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.student?.name ?? item.student?.email ?? "Student"}
                  </p>
                </div>
                {item.status && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                    {item.status}
                  </span>
                )}
              </div>
            ))}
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

export function AdminOrdersTopic() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getAllOrders()).items,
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
      const course = (order.course?.title ?? "").toLowerCase();
      const student = (
        order.student?.name ??
        order.student?.email ??
        ""
      ).toLowerCase();
      const matchesQuery = !q || course.includes(q) || student.includes(q);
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
        title="No orders yet"
        description="Platform orders will appear here."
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
        searchPlaceholder="Search course or student..."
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
                  className="flex flex-wrap items-center justify-between gap-2 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {order.course?.title ??
                        `Order #${(orderId || String(index + 1)).slice(0, 8)}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.student?.name ?? order.student?.email ?? "Student"}
                    </p>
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

export function AdminPaymentsTopic() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetcher = useCallback(
    async () => (await dashboardService.getAllPayments()).items,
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
      const student = (
        payment.student?.name ??
        payment.student?.email ??
        ""
      ).toLowerCase();
      const matchesQuery = !q || tx.includes(q) || student.includes(q);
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
        title="No payments yet"
        description="Platform payment records will appear here."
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
        searchPlaceholder="Search transaction or student..."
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
                  className="flex flex-wrap items-center justify-between gap-2 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {payment.transactionId ??
                        `Payment #${(paymentId || String(index + 1)).slice(0, 8)}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {payment.student?.name ?? payment.student?.email ?? "Student"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">
                      ${Number(payment.amount ?? 0).toFixed(2)}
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
