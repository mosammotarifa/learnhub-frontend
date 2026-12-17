import { ApiError, apiRequest } from "@/lib/api-client";
import { normalizeListResponse, unwrapData } from "@/lib/response-utils";
import type { ApiResponse } from "@/types/api.type";
import type {
  CreateTeacherProfileBody,
  ReviewTeacherProfileBody,
  TeacherProfile,
  UpdateTeacherProfileBody,
} from "@/types/teacher-profile.type";

export const teacherProfileService = {
  async getPublicProfiles(limit = 50) {
    const res = await apiRequest<unknown>(`/teacher-profiles?limit=${limit}`);
    return normalizeListResponse<TeacherProfile>(res, limit);
  },

  async getMyProfile(): Promise<TeacherProfile | null> {
    try {
      const res = await apiRequest<
        ApiResponse<TeacherProfile | { profile?: TeacherProfile }> | TeacherProfile
      >("/teacher-profiles/me");
      const data = unwrapData<TeacherProfile | { profile?: TeacherProfile } | null>(
        res,
      );
      if (data && typeof data === "object" && "profile" in data) {
        return data.profile ?? null;
      }
      return (data as TeacherProfile) ?? null;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  },

  async createMyProfile(input: CreateTeacherProfileBody) {
    return apiRequest<ApiResponse<TeacherProfile>>("/teacher-profiles/me", {
      method: "POST",
      body: input,
    });
  },

  async updateMyProfile(input: UpdateTeacherProfileBody) {
    return apiRequest<ApiResponse<TeacherProfile>>("/teacher-profiles/me", {
      method: "PATCH",
      body: input,
    });
  },

  async submitMyProfile() {
    return apiRequest<ApiResponse<TeacherProfile>>(
      "/teacher-profiles/me/submit",
      {
        method: "PATCH",
      },
    );
  },

  async getAdminPendingProfiles() {
    const res = await apiRequest<unknown>("/teacher-profiles/admin/pending");
    return normalizeListResponse<TeacherProfile>(res, 50);
  },

  async getAdminAllProfiles() {
    const res = await apiRequest<unknown>("/teacher-profiles/admin/all");
    return normalizeListResponse<TeacherProfile>(res, 50);
  },

  async reviewProfile(profileId: string, body: ReviewTeacherProfileBody) {
    return apiRequest<ApiResponse<TeacherProfile>>(
      `/teacher-profiles/${profileId}/review`,
      {
        method: "PATCH",
        body,
      },
    );
  },
};
