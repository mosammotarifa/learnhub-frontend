export type UserRole = "student" | "teacher" | "admin";
export type UserStatus = "active" | "suspended";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  status: UserStatus;
  phone?: string | null;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string | null;
  image?: string | null;
}
