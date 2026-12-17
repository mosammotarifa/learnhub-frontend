import type { Metadata } from "next";
import { TeacherPublicProfile } from "@/components/teachers/TeacherPublicProfile";

export const metadata: Metadata = {
  title: "Instructor Profile",
};

export default async function TeacherProfilePage({
  params,
}: {
  params: Promise<{ teacherId: string }>;
}) {
  const { teacherId } = await params;

  return (
    <main className="flex-1 bg-slate-50/70 py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TeacherPublicProfile teacherId={teacherId} />
      </div>
    </main>
  );
}
