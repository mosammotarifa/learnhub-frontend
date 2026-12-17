import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import type { ApiResponse } from "@/types/api.type";
import type { UpdateProfileInput, UserProfile } from "@/types/profile.type";

export const profileService = {
  async getProfile() {
    return authClient.getSession();
  },

  async updateProfile(input: UpdateProfileInput) {
    return apiRequest<ApiResponse<UserProfile>>("/users/me", {
      method: "PATCH",
      body: input,
    });
  },
};
