import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, GraduationCap, ShieldCheck } from "lucide-react";

import { AuthShell, type AuthHighlight } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
};

const loginHighlights: AuthHighlight[] = [
  {
    icon: GraduationCap,
    title: "Resume right where you stopped",
    description: "Jump straight back into your active lessons and modules.",
  },
  {
    icon: BookOpen,
    title: "Track your course progress",
    description: "Keep tabs on completed chapters, quizzes, and milestones.",
  },
  {
    icon: ShieldCheck,
    title: "Personalized dashboard",
    description: "Manage enrollments and learning goals in one place.",
  },
];

export default function LoginPage() {
  return (
    <AuthShell
      mode="login"
      badge="Welcome back"
      headline="Keep learning. Keep growing."
      description="Pick up where you left off and continue building the skills that matter."
      highlights={loginHighlights}
      footnote="Every day is a chance to learn something new."
      formTitle="Sign in to LearnHub"
      formSubtitle="Enter your credentials to access your learning dashboard."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-indigo-600 hover:underline"
          >
            Create account
          </Link>
        </p>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
