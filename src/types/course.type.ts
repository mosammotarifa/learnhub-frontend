export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type CourseStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "published"
  | "archived";

export interface Category {
  id?: string;
  _id?: string;
  name: string;
  slug?: string;
  status?: string;
  isActive?: boolean;
}

export interface CourseInstructor {
  id?: string;
  _id?: string;
  name?: string;
  image?: string | null;
}

export interface Course {
  id?: string;
  _id?: string;
  teacherId?: string;
  categoryId?: string;

  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  thumbnail: string;

  language?: string;
  level: CourseLevel;

  requirements?: string[];
  learningOutcomes?: string[];

  price: number;
  currency?: "usd";
  duration?: number;

  status?: CourseStatus;
  rejectionReason?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  publishedAt?: string | null;

  isDeleted?: boolean;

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
  id?: string;
  _id?: string;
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
  id?: string;
  _id?: string;
  title: string;
  description?: string | null;
  order?: number;
  lessons?: LessonItem[];
}

export interface CourseReview {
  id?: string;
  _id?: string;
  rating: number;
  comment?: string | null;
  createdAt?: string;
  studentId?: string;
  userId?: string;
  student?: {
    id?: string;
    _id?: string;
    name?: string;
    image?: string | null;
  } | null;
  user?: {
    id?: string;
    _id?: string;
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

export interface CreateCourseBody {
  categoryId: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  language: string;
  level: CourseLevel;
  requirements: string[];
  learningOutcomes: string[];
  price: number;
  duration: number;
}

export interface UpdateCourseBody {
  categoryId?: string;
  title?: string;
  slug?: string;
  subtitle?: string;
  description?: string;
  thumbnail?: string;
  language?: string;
  level?: CourseLevel;
  requirements?: string[];
  learningOutcomes?: string[];
  price?: number;
  duration?: number;
}

export interface CreateCategoryInput {
  name: string;
  slug?: string;
  description?: string;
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
