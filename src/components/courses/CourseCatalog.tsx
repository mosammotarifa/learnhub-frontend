
"use client";

import { useEffect, useState } from "react";
import type { Course } from "@/types/course";
import {
  getAllCourses,
  getPaginatedCourses,
} from "@/services/course.service";

import CourseSearch from "./CourseSearch";
import CourseList from "./CourseList";
import CourseFilter from "./CourseFilter";
import CourseSort from "./CourseSort";
import CoursePriceFilter from "./CoursePriceFilter";
import CoursePagination from "./CoursePagination";

const CourseCatalog = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch paginated courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);

        const response = await getPaginatedCourses(
          search,
          category,
          sort,
          minPrice,
          maxPrice,
          currentPage,
        );

        setCourses(response.data);
        setTotalPages(response.pagination.totalPages);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [search, category, sort, minPrice, maxPrice, currentPage]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getAllCourses();

        const uniqueCategories = [
          ...new Set(data.map((course) => course.category)),
        ];

        setCategories(uniqueCategories);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div>
      {/* Filters */}
      <div className="mb-10 flex flex-col items-center justify-between gap-4 md:flex-row">
        <CourseSearch
          searchValue={search}
          onSearchChange={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
        />

        <CourseFilter
          categories={categories}
          selectedCategory={category}
          onCategoryChange={(value) => {
            setCategory(value);
            setCurrentPage(1);
          }}
        />

        <CourseSort
          sortValue={sort}
          onSortChange={(value) => {
            setSort(value);
            setCurrentPage(1);
          }}
        />

        <CoursePriceFilter
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={(value) => {
            setMinPrice(value);
            setCurrentPage(1);
          }}
          onMaxPriceChange={(value) => {
            setMaxPrice(value);
            setCurrentPage(1);
          }}
        />
      </div>

      {/* Course list */}
      {loading ? (
        <p className="py-12 text-center text-slate-500">
          Loading courses...
        </p>
      ) : (
        <>
          <CourseList courses={courses} />

          <CoursePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};

export default CourseCatalog;
