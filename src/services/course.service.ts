import axiosInstance from "@/app/lib/axios";
import type { Course } from "@/types/course";

interface CourseResponse {
  success: boolean;
  message: string;
  data: Course[];
}

interface CoursePagination {
  currentPage: number;
  totalPages: number;
  totalCourses: number;
}

interface PaginatedCourseResponse {
  success: boolean;
  message: string;
  data: Course[];
  pagination: CoursePagination;
}

// Fetch all courses
export const getAllCourses = async (
  search?: string,
  category?: string,
  sort?: string,
  minPrice?: string,
  maxPrice?: string,
): Promise<Course[]> => {
  const response = await axiosInstance.get<CourseResponse>("/api/courses", {
    params: {
      search,
      category,
      sort,
      minPrice,
      maxPrice,
    },
  });

  return response.data.data;
};

// Fetch paginated courses
export const getPaginatedCourses = async (
  search?: string,
  category?: string,
  sort?: string,
  minPrice?: string,
  maxPrice?: string,
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedCourseResponse> => {
  const response = await axiosInstance.get<PaginatedCourseResponse>(
    "/api/courses",
    {
      params: {
        search,
        category,
        sort,
        minPrice,
        maxPrice,
        page,
        limit,
      },
    },
  );

  return response.data;
};
// Fetch a single course by ID
export const getCourseById = async (id: string): Promise<Course> => {
  const response = await axiosInstance.get<{
    success: boolean;
    message: string;
    data: Course;
  }>(`/api/courses/${id}`);

  return response.data.data;
};
