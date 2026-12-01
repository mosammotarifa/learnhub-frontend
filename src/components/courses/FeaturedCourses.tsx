
import type { Course } from "@/types/course";
import CourseCard from "./CourseCard";

interface FeaturedCoursesProps {
  courses: Course[];
}

const FeaturedCourses = ({ courses }: FeaturedCoursesProps) => {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold text-slate-900">
          Featured Courses
        </h2>
        <p className="mt-3 text-slate-600">
          Explore our courses and start learning today.
        </p>
      </div>

      {courses.length === 0 ? (
        <p className="text-center text-slate-500">
          No courses available yet.
        </p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course._id} course={course} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FeaturedCourses;
