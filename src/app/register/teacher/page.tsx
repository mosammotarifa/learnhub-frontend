import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, GraduationCap, ShieldCheck } from "lucide-react";

import { AuthShell, type AuthHighlight } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Teacher Registration",
  description:
    "Create a teacher account and submit your application for admin approval on LearnHub.",
};

const teacherHighlights: AuthHighlight[] = [
  {
    icon: GraduationCap,
    title: "Create your instructor account",
    description:
      "Register and submit your teaching application to the admin team in one step.",
  },
  {
    icon: ShieldCheck,
    title: "Build & publish your Teacher Profile",
    description:
      "Once approved, customize your public instructor profile and submit it for review.",
  },
  {
    icon: BookOpen,
    title: "Launch structured courses",
    description:
      "Organize sections, lessons, and video content for learners worldwide.",
  },
];

export default function TeacherRegisterPage() {
  return (
    <AuthShell
      mode="register"
      badge="Teach on LearnHub"
      headline="Share your expertise. Inspire learners."
      description="Create your teacher account, apply for instructor approval, and launch your public teacher profile."
      highlights={teacherHighlights}
      footnote="Admin approval unlocks course creation and your public teacher profile."
      formTitle="Create a Teacher Account"
      formSubtitle="Register and submit your instructor application for admin approval."
      wide
      footer={
        <div className="space-y-3 text-center">
          <p className="text-sm text-muted-foreground">
            Want a student account instead?{" "}
            <Link
              href="/register"
              className="font-semibold text-indigo-600 hover:underline"
            >
              Register as Student
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-indigo-600 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      }
    >
      <RegisterForm defaultAccountType="teacher" />
    </AuthShell>
  );
}
