import type { Metadata } from "next";
import { CoursePlayer } from "@/components/learn/CoursePlayer";

export const metadata: Metadata = {
  title: "Course Player",
};

export default async function LearnCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

  return (
    <main className="flex-1 bg-slate-50/70 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CoursePlayer courseId={courseId} />
      </div>
    </main>
  );
}
