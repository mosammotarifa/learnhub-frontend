import type { Metadata } from "next";
import { TeachersDirectory } from "@/components/teachers/TeachersDirectory";

export const metadata: Metadata = {
  title: "Instructors",
  description: "Meet approved LearnHub instructors and explore their courses.",
};

export default function TeachersPage() {
  return (
    <main className="flex-1 bg-slate-50/70 py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TeachersDirectory />
      </div>
    </main>
  );
}
