import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { Course } from "@/types/course";

interface CourseCardProps {
  course: Course;
}

const CourseCard = ({ course }: CourseCardProps) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex h-44 items-center justify-center bg-indigo-50">
        <BookOpen size={64} className="text-primary" strokeWidth={1.2} />
      </div>

      <div className="p-6">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-primary">
          {course.category}
        </span>

        <h3 className="mt-4 text-lg font-bold text-slate-900">
          {course.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {course.description}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-lg font-bold text-primary">
            ৳{course.price}
          </span>

          <Link
            href={`/courses/${course._id}`}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
