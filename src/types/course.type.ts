export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type CourseStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "archived";

export interface Category {
  id: string;
  name: string;
  slug?: string;
  status?: string;
  isActive?: boolean;
}

export interface CourseInstructor {
  id?: string;
  name?: string;
  image?: string | null;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  thumbnail?: string | null;
  price: number;
  level?: CourseLevel | string | null;
  status?: CourseStatus | string;
  isDeleted?: boolean;
  categoryId?: string;
  category?: Category | null;
  teacher?: CourseInstructor | null;
  instructor?: CourseInstructor | null;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    enrollments?: number;
    sections?: number;
    reviews?: number;
  };
}

export interface LessonItem {
  id: string;
  title: string;
  content?: string | null;
  description?: string | null;
  videoUrl?: string | null;
  duration?: number | null;
  order?: number;
  isFree?: boolean;
  isCompleted?: boolean;
  completed?: boolean;
  sectionId?: string;
}

export interface CourseSection {
  id: string;
  title: string;
  description?: string | null;
  order?: number;
  lessons?: LessonItem[];
}

export interface CourseReview {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt?: string;
  studentId?: string;
  userId?: string;
  student?: {
    id?: string;
    name?: string;
    image?: string | null;
  } | null;
  user?: {
    id?: string;
    name?: string;
    image?: string | null;
  } | null;
}

export interface CourseQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  level?: string;
  priceType?: "all" | "free" | "paid";
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "title_asc";
}

export interface CreateCourseInput {
  title: string;
  description: string;
  categoryId: string;
  price: number;
  level?: CourseLevel;
  thumbnail?: string | null;
}

export type UpdateCourseInput = Partial<CreateCourseInput>;

export interface CreateCategoryInput {
  name: string;
  slug?: string;
}

export interface SectionInput {
  title: string;
  description?: string;
  order?: number;
}

export interface LessonInput {
  title: string;
  content?: string;
  videoUrl?: string | null;
  duration?: number;
  order?: number;
  isFree?: boolean;
}
