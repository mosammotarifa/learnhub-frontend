import type { Metadata } from "next";
import { CurriculumManager } from "@/components/dashboard/CurriculumManager";

export const metadata: Metadata = {
  title: "Course Curriculum",
};

export default async function TeacherCourseCurriculumPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

  return (
    <main className="flex-1 bg-slate-50/70 py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <CurriculumManager courseId={courseId} />
      </div>
    </main>
  );
}
