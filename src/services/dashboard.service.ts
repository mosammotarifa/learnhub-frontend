import { ApiError, apiRequest } from "@/lib/api-client";
import { getEntityId, normalizeListResponse, unwrapData } from "@/lib/response-utils";
import type { ApiResponse } from "@/types/api.type";
import type { Course } from "@/types/course.type";
import type {
  AdminUserItem,
  DashboardOverviewData,
  EnrollmentItem,
  OrderItem,
  PaymentItem,
  TeacherApplicationItem,
  WishlistItem,
} from "@/types/dashboard.type";
import type { UserRole, UserStatus } from "@/types/profile.type";

async function wishlistRequest<T>(
  suffix: string,
  options?: Parameters<typeof apiRequest<T>>[1],
): Promise<T> {
  try {
    return await apiRequest<T>(`/wishlists${suffix}`, options);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return apiRequest<T>(`/wishlist${suffix}`, options);
    }
    throw err;
  }
}

function unwrapJoinedObject(
  value: unknown,
): Record<string, unknown> | null {
  if (Array.isArray(value)) {
    const first = value[0];
    return first && typeof first === "object"
      ? (first as Record<string, unknown>)
      : null;
  }
  if (value && typeof value === "object") {
    return value as Record<string, unknown>;
  }
  return null;
}

function normalizeEnrollmentItem(raw: unknown): EnrollmentItem {
  if (!raw || typeof raw !== "object") {
    return { id: "" };
  }

  const record = raw as Record<string, unknown>;
  const rawCourseObj =
    unwrapJoinedObject(record.course) ??
    unwrapJoinedObject(record.courseDetails) ??
    unwrapJoinedObject(record.courseInfo) ??
    unwrapJoinedObject(record.courseData) ??
    unwrapJoinedObject(record.courseId);

  const flatTitle =
    typeof record.courseTitle === "string"
      ? record.courseTitle
      : typeof record.title === "string"
        ? record.title
        : undefined;
  const flatSlug =
    typeof record.courseSlug === "string"
      ? record.courseSlug
      : typeof record.slug === "string"
        ? record.slug
        : undefined;
  const flatThumbnail =
    typeof record.courseThumbnail === "string"
      ? record.courseThumbnail
      : typeof record.thumbnail === "string"
        ? record.thumbnail
        : undefined;

  const resolvedCourseId =
    (typeof record.courseId === "string" && record.courseId) ||
    getEntityId(record.courseId) ||
    getEntityId(rawCourseObj) ||
    undefined;

  const course: Course | null = rawCourseObj
    ? ({
        ...(rawCourseObj as unknown as Course),
        id: getEntityId(rawCourseObj) || resolvedCourseId || "",
        title:
          (typeof rawCourseObj.title === "string" && rawCourseObj.title) ||
          flatTitle ||
          "Enrolled Course",
        slug:
          (typeof rawCourseObj.slug === "string" && rawCourseObj.slug) ||
          flatSlug ||
          "",
        thumbnail:
          (typeof rawCourseObj.thumbnail === "string" &&
            rawCourseObj.thumbnail) ||
          flatThumbnail,
      } as Course)
    : flatTitle || flatSlug || flatThumbnail
      ? ({
          id: resolvedCourseId ?? "",
          title: flatTitle ?? "Enrolled Course",
          slug: flatSlug ?? "",
          thumbnail: flatThumbnail,
        } as Course)
      : null;

  const rawStudentObj =
    unwrapJoinedObject(record.student) ??
    unwrapJoinedObject(record.user) ??
    unwrapJoinedObject(record.studentId) ??
    unwrapJoinedObject(record.userId);

  const student = rawStudentObj
    ? {
        id: getEntityId(rawStudentObj) || undefined,
        name:
          typeof rawStudentObj.name === "string"
            ? rawStudentObj.name
            : undefined,
        email:
          typeof rawStudentObj.email === "string"
            ? rawStudentObj.email
            : undefined,
      }
    : null;

  const rawProgress =
    record.progress ??
    record.progressPercentage ??
    record.completionPercentage;
  let progress: number | undefined;
  if (typeof rawProgress === "number" && Number.isFinite(rawProgress)) {
    progress = rawProgress;
  } else if (rawProgress && typeof rawProgress === "object") {
    const pct =
      (rawProgress as Record<string, unknown>).percentage ??
      (rawProgress as Record<string, unknown>).progress;
    if (typeof pct === "number" && Number.isFinite(pct)) {
      progress = pct;
    }
  }

  return {
    id: getEntityId(record) || resolvedCourseId || "",
    courseId: resolvedCourseId,
    progress,
    status: typeof record.status === "string" ? record.status : undefined,
    createdAt:
      typeof record.createdAt === "string"
        ? record.createdAt
        : typeof record.enrolledAt === "string"
          ? record.enrolledAt
          : undefined,
    course,
    student,
  };
}

export const dashboardService = {
  async getOverview(role: UserRole) {
    const endpoint =
      role === "admin"
        ? "/dashboard/admin"
        : role === "teacher"
          ? "/dashboard/teacher"
          : "/dashboard/student";

    const res = await apiRequest<ApiResponse<DashboardOverviewData> | DashboardOverviewData>(
      endpoint,
    );
    return unwrapData<DashboardOverviewData>(res);
  },

  async getMyEnrollments() {
    const first = normalizeListResponse<unknown>(
      await apiRequest<unknown>("/enrollments/my?page=1&limit=100"),
      100,
    );
    const items = [...first.items];

    if (first.pagination.totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: first.pagination.totalPages - 1 }, (_, idx) =>
          apiRequest<unknown>(`/enrollments/my?page=${idx + 2}&limit=100`).then(
            (res) => normalizeListResponse<unknown>(res, 100),
          ),
        ),
      );
      for (const pageRes of rest) {
        items.push(...pageRes.items);
      }
    }

    return {
      items: items.map(normalizeEnrollmentItem),
      pagination: first.pagination,
    };
  },

  async getAllEnrollments() {
    const res = await apiRequest<unknown>(
      "/enrollments/admin/all?page=1&limit=100",
    );
    const normalized = normalizeListResponse<unknown>(res, 100);
    return {
      items: normalized.items.map(normalizeEnrollmentItem),
      pagination: normalized.pagination,
    };
  },

  async getMyWishlist() {
    const res = await wishlistRequest<unknown>("/my?page=1&limit=100");
    return normalizeListResponse<WishlistItem>(res, 100);
  },

  async addToWishlist(courseId: string) {
    return wishlistRequest<ApiResponse<unknown>>("", {
      method: "POST",
      body: { courseId },
    });
  },

  async removeFromWishlist(courseId: string) {
    return wishlistRequest<ApiResponse<unknown>>(`/${courseId}`, {
      method: "DELETE",
    });
  },

  async getMyOrders() {
    const res = await apiRequest<unknown>("/orders/my?page=1&limit=100");
    return normalizeListResponse<OrderItem>(res, 100);
  },

  async getAllOrders() {
    const res = await apiRequest<unknown>("/orders/admin/all?page=1&limit=100");
    return normalizeListResponse<OrderItem>(res, 100);
  },

  async getMyPayments() {
    const res = await apiRequest<unknown>("/payments/my?page=1&limit=100");
    return normalizeListResponse<PaymentItem>(res, 100);
  },

  async getAllPayments() {
    const res = await apiRequest<unknown>("/payments/admin/all?page=1&limit=100");
    return normalizeListResponse<PaymentItem>(res, 100);
  },

  async createCheckoutSession(courseId: string) {
    return apiRequest<ApiResponse<{ url?: string; checkoutUrl?: string }>>(
      "/payments/checkout",
      {
        method: "POST",
        body: { courseId },
      },
    );
  },

  async submitTeacherApplication(payload: {
    bio: string;
    expertise: string[];
    experienceYears: number;
    qualifications: string;
  }) {
    return apiRequest<ApiResponse<TeacherApplicationItem>>(
      "/teacher-applications",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  async getTeacherApplications() {
    const res = await apiRequest<unknown>("/teacher-applications?page=1&limit=100");
    return normalizeListResponse<TeacherApplicationItem>(res, 100);
  },

  async reviewTeacherApplication(
    applicationId: string,
    payload: { status: "approved" | "rejected"; reviewNote?: string },
  ) {
    return apiRequest<ApiResponse<TeacherApplicationItem>>(
      `/teacher-applications/${applicationId}/review`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },

  async getAdminUsers() {
    const res = await apiRequest<unknown>("/admin/users?page=1&limit=100");
    return normalizeListResponse<AdminUserItem>(res, 100);
  },

  async updateAdminUserStatus(userId: string, status: UserStatus) {
    return apiRequest<ApiResponse<AdminUserItem>>(
      `/admin/users/${userId}/status`,
      {
        method: "PATCH",
        body: { status },
      },
    );
  },
};
