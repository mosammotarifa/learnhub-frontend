import type { Metadata } from "next";
import { CoursesCatalog } from "@/components/courses/CoursesCatalog";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse, search, filter, and sort expert-led courses on LearnHub.",
};

export default function CoursesPage() {
  return (
    <main className="flex-1 bg-slate-50/70 py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CoursesCatalog />
      </div>
    </main>
  );
}
