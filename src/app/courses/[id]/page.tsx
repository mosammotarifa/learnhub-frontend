"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getCourseById } from "@/services/course.service";
import type { Course } from "@/types/course";
import Link from "next/link";
const CourseDetailsPage = () => {
  const params = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const data = await getCourseById(params.id);
        setCourse(data);
      } catch (error) {
        console.error("Failed to fetch course:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourse();
  }, [params.id]);
  if (isLoading) {
    return <p className="p-10 text-center">Loading course...</p>;
  }

  if (!course) {
    return <p className="p-10 text-center">Course not found.</p>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <Link
        href="/courses"
        className="mb-8 inline-flex items-center text-sm font-semibold text-primary transition hover:text-primary-dark"
      >
        ← Back to Courses
      </Link>
      <div className="grid gap-10 lg:grid-cols-[1fr_350px]">
        <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
          {course.category}
        </span>

        <h1 className="mt-6 text-4xl font-bold text-slate-900">
          {course.title}
        </h1>

        <p className="mt-5 leading-7 text-slate-600">{course.description}</p>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Course Price</p>

          <p className="mt-2 text-3xl font-bold text-primary">
            ৳{course.price}
          </p>

          <button className="mt-6 w-full rounded-lg bg-primary px-8 py-3 font-semibold text-white transition hover:bg-primary-dark">
            Enroll Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailsPage;
