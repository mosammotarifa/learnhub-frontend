import {
  BookCheck,
  CreditCard,
  FolderTree,
  GraduationCap,
  Heart,
  LayoutDashboard,
  type LucideIcon,
  Receipt,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  Video,
} from "lucide-react";
import type { UserRole } from "@/types/profile.type";

export type DashboardTopicId =
  | "overview"
  | "enrollments"
  | "wishlist"
  | "orders"
  | "payments"
  | "apply-teacher"
  | "my-courses"
  | "teacher-profile"
  | "users"
  | "applications"
  | "teacher-profiles"
  | "course-reviews"
  | "categories"
  | "admin-enrollments"
  | "admin-orders"
  | "admin-payments";

export interface DashboardTopic {
  id: DashboardTopicId;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const STUDENT_TOPICS: DashboardTopic[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Your learning summary and recent activity.",
    icon: LayoutDashboard,
  },
  {
    id: "enrollments",
    label: "My Enrollments",
    description: "Courses you are currently enrolled in.",
    icon: BookCheck,
  },
  {
    id: "wishlist",
    label: "Wishlist",
    description: "Courses saved for later.",
    icon: Heart,
  },
  {
    id: "orders",
    label: "Orders",
    description: "Your course purchase orders.",
    icon: Receipt,
  },
  {
    id: "payments",
    label: "Payments",
    description: "Your payment and transaction history.",
    icon: CreditCard,
  },
  {
    id: "apply-teacher",
    label: "Become a Teacher",
    description: "Submit an application to teach on LearnHub.",
    icon: GraduationCap,
  },
];

export const TEACHER_TOPICS: DashboardTopic[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Your teaching performance and course summary.",
    icon: LayoutDashboard,
  },
  {
    id: "my-courses",
    label: "My Courses",
    description: "Manage drafts, submissions, and published courses.",
    icon: Video,
  },
  {
    id: "teacher-profile",
    label: "Teacher Profile",
    description: "Manage your instructor profile visible to students and admins.",
    icon: UserRound,
  },
];

export const ADMIN_TOPICS: DashboardTopic[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Platform-wide metrics and activity overview.",
    icon: LayoutDashboard,
  },
  {
    id: "users",
    label: "Users",
    description: "Manage registered users and account status.",
    icon: Users,
  },
  {
    id: "applications",
    label: "Teacher Applications",
    description: "Review and approve instructor applications.",
    icon: GraduationCap,
  },
  {
    id: "teacher-profiles",
    label: "Teacher Profiles",
    description: "Approve or reject submitted teacher profiles.",
    icon: UserRound,
  },
  {
    id: "course-reviews",
    label: "Course Moderation",
    description: "Review pending courses and oversee all courses.",
    icon: ShieldCheck,
  },
  {
    id: "categories",
    label: "Categories",
    description: "Create and organize course categories.",
    icon: FolderTree,
  },
  {
    id: "admin-enrollments",
    label: "All Enrollments",
    description: "Monitor student enrollments across the platform.",
    icon: Sparkles,
  },
  {
    id: "admin-orders",
    label: "All Orders",
    description: "View all platform course orders.",
    icon: Receipt,
  },
  {
    id: "admin-payments",
    label: "All Payments",
    description: "View all platform payment transactions.",
    icon: CreditCard,
  },
];

export function getTopicsForRole(role?: UserRole | string): DashboardTopic[] {
  if (role === "admin") return ADMIN_TOPICS;
  if (role === "teacher") return TEACHER_TOPICS;
  return STUDENT_TOPICS;
}
