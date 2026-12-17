import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, GraduationCap, ShieldCheck } from "lucide-react";

import { AuthShell, type AuthHighlight } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
};

const registerHighlights: AuthHighlight[] = [
  {
    icon: GraduationCap,
    title: "Learn from expert instructors",
    description: "Structured, practical courses taught by industry practitioners.",
  },
  {
    icon: BookOpen,
    title: "Access your courses anytime",
    description: "Stream lessons on your schedule across desktop and mobile.",
  },
  {
    icon: ShieldCheck,
    title: "Learn at your own pace",
    description: "Build real-world skills step by step without deadlines.",
  },
];

export default function RegisterPage() {
  return (
    <AuthShell
      mode="register"
      badge="Start your learning journey"
      headline="Invest in yourself. Build your future."
      description="Discover expert-led courses and develop the skills that move your career forward."
      highlights={registerHighlights}
      footnote="Your next chapter starts here."
      formTitle="Create your account"
      formSubtitle="Join LearnHub and start learning today."
      footer={
        <div className="space-y-3 text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-indigo-600 hover:underline"
            >
              Sign in
            </Link>
          </p>
          <p className="text-xs text-muted-foreground">
            By creating an account, you agree to our Terms of Service and
            Privacy Policy.
          </p>
        </div>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
