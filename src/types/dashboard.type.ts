import type { Course } from "./course.type";
import type { UserRole, UserStatus } from "./profile.type";

export interface EnrollmentItem {
  id: string;
  courseId?: string;
  progress?: number;
  status?: string;
  createdAt?: string;
  course?: Course | null;
  student?: {
    id?: string;
    name?: string;
    email?: string;
  } | null;
}

export interface WishlistItem {
  id: string;
  courseId: string;
  createdAt?: string;
  course?: Course | null;
}

export interface OrderItem {
  id: string;
  amount?: number;
  totalAmount?: number;
  status?: string;
  createdAt?: string;
  course?: Course | null;
  student?: {
    name?: string;
    email?: string;
  } | null;
}

export interface PaymentItem {
  id: string;
  amount?: number;
  currency?: string;
  status?: string;
  transactionId?: string;
  createdAt?: string;
  orderId?: string;
  student?: {
    name?: string;
    email?: string;
  } | null;
}

export interface TeacherApplicationItem {
  id?: string;
  _id?: string;
  bio?: string;
  expertise?: string | string[];
  experience?: string | number;
  experienceYears?: number;
  qualifications?: string | string[];
  status: "pending" | "approved" | "rejected" | string;
  reviewNote?: string | null;
  rejectionReason?: string | null;
  createdAt?: string;
  user?: {
    id?: string;
    _id?: string;
    name?: string;
    email?: string;
    image?: string | null;
  } | null;
  applicant?: {
    id?: string;
    _id?: string;
    name?: string;
    email?: string;
    image?: string | null;
  } | null;
  student?: {
    id?: string;
    _id?: string;
    name?: string;
    email?: string;
    image?: string | null;
  } | null;
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  image?: string | null;
  createdAt?: string;
}

export type DashboardOverviewData = Record<string, unknown>;
