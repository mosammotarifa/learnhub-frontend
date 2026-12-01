import type { Course } from "@/types/course";
import CourseCard from "./CourseCard";

interface CourseListProps {
  courses: Course[];
}

const CourseList = ({ courses }: CourseListProps) => {
  if (courses.length === 0) {
    return (
      <p className="py-12 text-center text-slate-500">No courses found.</p>
    );
  }

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course._id} course={course} />
      ))}
    </div>
  );
};

export default CourseList;
