import type { Metadata } from "next";
import { CourseDetailView } from "@/components/courses/CourseDetailView";

export const metadata: Metadata = {
  title: "Course Details",
};

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <main className="flex-1 bg-slate-50/70 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <CourseDetailView slug={slug} />
      </div>
    </main>
  );
}
