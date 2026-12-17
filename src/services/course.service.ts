import { apiRequest } from "@/lib/api-client";
import { normalizeListResponse, unwrapData } from "@/lib/response-utils";
import type { ApiResponse } from "@/types/api.type";
import type {
  Category,
  Course,
  CourseQueryParams,
  CourseReview,
  CourseSection,
  CreateCategoryInput,
  CreateCourseBody,
  LessonInput,
  LessonItem,
  SectionInput,
  UpdateCourseBody,
} from "@/types/course.type";

function buildCourseQueryString(params: CourseQueryParams): string {
  const sp = new URLSearchParams();

  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.search?.trim()) sp.set("search", params.search.trim());
  if (params.categoryId) sp.set("categoryId", params.categoryId);
  if (params.level && params.level !== "all") sp.set("level", params.level);
  if (params.priceType === "free") sp.set("isFree", "true");
  if (params.priceType === "paid") sp.set("isFree", "false");

  if (params.sort) {
    switch (params.sort) {
      case "newest":
        sp.set("sortBy", "createdAt");
        sp.set("sortOrder", "desc");
        break;
      case "oldest":
        sp.set("sortBy", "createdAt");
        sp.set("sortOrder", "asc");
        break;
      case "price_asc":
        sp.set("sortBy", "price");
        sp.set("sortOrder", "asc");
        break;
      case "price_desc":
        sp.set("sortBy", "price");
        sp.set("sortOrder", "desc");
        break;
      case "title_asc":
        sp.set("sortBy", "title");
        sp.set("sortOrder", "asc");
        break;
    }
  }

  const query = sp.toString();
  return query ? `?${query}` : "";
}

export const courseService = {
  async getPublishedCourses(params: CourseQueryParams = {}) {
    const query = buildCourseQueryString(params);
    const res = await apiRequest<unknown>(`/courses${query}`);
    return normalizeListResponse<Course>(res, params.limit ?? 9);
  },

  async getCourseBySlug(slug: string) {
    const res = await apiRequest<ApiResponse<Course> | Course>(
      `/courses/${encodeURIComponent(slug)}`,
    );
    return unwrapData<Course>(res);
  },

  async getMyCourses() {
    const res = await apiRequest<unknown>("/courses/my?page=1&limit=100");
    return normalizeListResponse<Course>(res, 100);
  },

  async getPendingCourses() {
    const res = await apiRequest<unknown>("/courses/admin/pending?page=1&limit=100");
    return normalizeListResponse<Course>(res, 100);
  },

  async getAllAdminCourses() {
    const res = await apiRequest<unknown>("/courses/admin/all?page=1&limit=100");
    return normalizeListResponse<Course>(res, 100);
  },

  async createCourse(input: CreateCourseBody) {
    return apiRequest<ApiResponse<Course>>("/courses", {
      method: "POST",
      body: input,
    });
  },

  async updateCourse(courseId: string, input: UpdateCourseBody) {
    return apiRequest<ApiResponse<Course>>(`/courses/${courseId}`, {
      method: "PATCH",
      body: input,
    });
  },

  async submitCourse(courseId: string) {
    return apiRequest<ApiResponse<Course>>(`/courses/${courseId}/submit`, {
      method: "PATCH",
    });
  },

  async publishCourse(courseId: string) {
    return apiRequest<ApiResponse<Course>>(`/courses/${courseId}/publish`, {
      method: "PATCH",
    });
  },

  async archiveCourse(courseId: string) {
    return apiRequest<ApiResponse<Course>>(`/courses/${courseId}/archive`, {
      method: "PATCH",
    });
  },

  async deleteCourse(courseId: string) {
    return apiRequest<ApiResponse<unknown>>(`/courses/${courseId}`, {
      method: "DELETE",
    });
  },

  async restoreCourse(courseId: string) {
    return apiRequest<ApiResponse<Course>>(`/courses/${courseId}/restore`, {
      method: "PATCH",
    });
  },

  async reviewCourse(
    courseId: string,
    payload: {
      status: "approved" | "rejected" | "published";
      rejectionReason?: string;
    },
  ) {
    return apiRequest<ApiResponse<Course>>(`/courses/${courseId}/review`, {
      method: "PATCH",
      body: payload,
    });
  },

  // Categories
  async getCategories() {
    const firstRes = await apiRequest<unknown>("/categories?page=1&limit=100");
    const first = normalizeListResponse<Category>(firstRes, 100);

    if (first.pagination.totalPages <= 1) {
      return first.items;
    }

    const restPages = await Promise.all(
      Array.from({ length: first.pagination.totalPages - 1 }, (_, i) =>
        apiRequest<unknown>(`/categories?page=${i + 2}&limit=100`).then(
          (res) => normalizeListResponse<Category>(res, 100).items,
        ),
      ),
    );

    return [...first.items, ...restPages.flat()];
  },

  async createCategory(input: CreateCategoryInput) {
    return apiRequest<ApiResponse<Category>>("/categories", {
      method: "POST",
      body: input,
    });
  },

  async updateCategory(categoryId: string, input: CreateCategoryInput) {
    return apiRequest<ApiResponse<Category>>(`/categories/${categoryId}`, {
      method: "PATCH",
      body: input,
    });
  },

  async updateCategoryStatus(categoryId: string, status: string) {
    return apiRequest<ApiResponse<Category>>(
      `/categories/${categoryId}/status`,
      {
        method: "PATCH",
        body: { status },
      },
    );
  },

  async restoreCategory(categoryId: string) {
    return apiRequest<ApiResponse<Category>>(
      `/categories/${categoryId}/restore`,
      {
        method: "PATCH",
      },
    );
  },

  async deleteCategory(categoryId: string) {
    return apiRequest<ApiResponse<unknown>>(`/categories/${categoryId}`, {
      method: "DELETE",
    });
  },

  // Sections
  async getCourseSections(courseId: string) {
    const res = await apiRequest<unknown>(`/sections/course/${courseId}`);
    return normalizeListResponse<CourseSection>(res, 50).items;
  },

  async createSection(courseId: string, input: SectionInput) {
    return apiRequest<ApiResponse<CourseSection>>(`/sections/${courseId}`, {
      method: "POST",
      body: input,
    });
  },

  async updateSection(sectionId: string, input: Partial<SectionInput>) {
    return apiRequest<ApiResponse<CourseSection>>(`/sections/${sectionId}`, {
      method: "PATCH",
      body: input,
    });
  },

  async deleteSection(sectionId: string) {
    return apiRequest<ApiResponse<unknown>>(`/sections/${sectionId}`, {
      method: "DELETE",
    });
  },

  async restoreSection(sectionId: string) {
    return apiRequest<ApiResponse<CourseSection>>(
      `/sections/${sectionId}/restore`,
      {
        method: "PATCH",
      },
    );
  },

  // Lessons & Learning Progress
  async getSectionLessons(sectionId: string) {
    const res = await apiRequest<unknown>(`/lessons/section/${sectionId}`);
    return normalizeListResponse<LessonItem>(res, 50).items;
  },

  async getLearningSectionLessons(sectionId: string) {
    const res = await apiRequest<unknown>(
      `/lessons/learning/section/${sectionId}`,
    );
    return normalizeListResponse<LessonItem>(res, 50).items;
  },

  async getLearningLessonById(lessonId: string) {
    const res = await apiRequest<ApiResponse<LessonItem> | LessonItem>(
      `/lessons/learning/${lessonId}`,
    );
    return unwrapData<LessonItem>(res);
  },

  async getEnrolledCourseLessons(courseId: string) {
    const res = await apiRequest<unknown>(`/lessons/course/${courseId}`);
    return res;
  },

  async createLesson(sectionId: string, input: LessonInput) {
    return apiRequest<ApiResponse<LessonItem>>(
      `/lessons/section/${sectionId}`,
      {
        method: "POST",
        body: input,
      },
    );
  },

  async updateLesson(lessonId: string, input: Partial<LessonInput>) {
    return apiRequest<ApiResponse<LessonItem>>(`/lessons/${lessonId}`, {
      method: "PATCH",
      body: input,
    });
  },

  async deleteLesson(lessonId: string) {
    return apiRequest<ApiResponse<unknown>>(`/lessons/${lessonId}`, {
      method: "DELETE",
    });
  },

  async restoreLesson(lessonId: string) {
    return apiRequest<ApiResponse<LessonItem>>(
      `/lessons/${lessonId}/restore`,
      {
        method: "PATCH",
      },
    );
  },

  async getCourseProgress(courseId: string) {
    const res = await apiRequest<unknown>(`/lesson-progress/course/${courseId}`);
    return unwrapData<Record<string, unknown>>(res);
  },

  async updateLessonProgress(lessonId: string, isCompleted: boolean) {
    return apiRequest<ApiResponse<unknown>>(`/lesson-progress/${lessonId}`, {
      method: "PATCH",
      body: { isCompleted, completed: isCompleted },
    });
  },

  // Reviews
  async getCourseReviews(courseId: string) {
    const res = await apiRequest<unknown>(`/reviews/course/${courseId}`);
    return normalizeListResponse<CourseReview>(res, 20).items;
  },

  async createReview(
    courseId: string,
    input: { rating: number; comment: string },
  ) {
    return apiRequest<ApiResponse<CourseReview>>(
      `/reviews/course/${courseId}`,
      {
        method: "POST",
        body: input,
      },
    );
  },

  async updateReview(
    reviewId: string,
    input: { rating?: number; comment?: string },
  ) {
    return apiRequest<ApiResponse<CourseReview>>(`/reviews/${reviewId}`, {
      method: "PATCH",
      body: input,
    });
  },

  async deleteReview(reviewId: string) {
    return apiRequest<ApiResponse<unknown>>(`/reviews/${reviewId}`, {
      method: "DELETE",
    });
  },
};
