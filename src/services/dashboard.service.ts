import { ApiError, apiRequest } from "@/lib/api-client";
import { normalizeListResponse, unwrapData } from "@/lib/response-utils";
import type { ApiResponse } from "@/types/api.type";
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
    const res = await apiRequest<unknown>("/enrollments/my");
    return normalizeListResponse<EnrollmentItem>(res, 20);
  },

  async getAllEnrollments() {
    const res = await apiRequest<unknown>("/enrollments/admin/all");
    return normalizeListResponse<EnrollmentItem>(res, 20);
  },

  async getMyWishlist() {
    const res = await wishlistRequest<unknown>("/my");
    return normalizeListResponse<WishlistItem>(res, 20);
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
    const res = await apiRequest<unknown>("/orders/my");
    return normalizeListResponse<OrderItem>(res, 20);
  },

  async getAllOrders() {
    const res = await apiRequest<unknown>("/orders/admin/all");
    return normalizeListResponse<OrderItem>(res, 20);
  },

  async getMyPayments() {
    const res = await apiRequest<unknown>("/payments/my");
    return normalizeListResponse<PaymentItem>(res, 20);
  },

  async getAllPayments() {
    const res = await apiRequest<unknown>("/payments/admin/all");
    return normalizeListResponse<PaymentItem>(res, 20);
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
    expertise: string;
    experience: number;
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
    const res = await apiRequest<unknown>("/teacher-applications");
    return normalizeListResponse<TeacherApplicationItem>(res, 20);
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
    const res = await apiRequest<unknown>("/admin/users");
    return normalizeListResponse<AdminUserItem>(res, 20);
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
