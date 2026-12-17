"use client";

import Link from "next/link";
import { ArrowRight, Compass, GraduationCap, ShieldCheck, Target } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AboutRoleCards() {
  const { user } = useAuth();

  const roles = [
    {
      icon: Compass,
      title: "For Students",
      description:
        "Browse categorized courses, save favorites to your wishlist, enroll securely, and monitor lesson progress from your dashboard.",
      href: user?.role === "student" ? "/dashboard?tab=enrollments" : "/courses",
      cta: user?.role === "student" ? "My Enrollments" : "Explore Courses",
    },
    {
      icon: GraduationCap,
      title: "For Teachers",
      description:
        user?.role === "admin"
          ? "Review instructor applications, manage teacher approvals, and keep course instruction quality high."
          : "Apply to become an instructor, build multi-section courses, submit drafts for review, and publish to learners worldwide.",
      href:
        user?.role === "admin"
          ? "/dashboard?tab=applications"
          : user?.role === "teacher"
            ? "/dashboard?tab=my-courses"
            : "/dashboard?tab=apply-teacher",
      cta:
        user?.role === "admin"
          ? "Review Applications"
          : user?.role === "teacher"
            ? "My Courses"
            : "Become a Teacher",
    },
    {
      icon: user?.role === "admin" ? ShieldCheck : Target,
      title: user?.role === "admin" ? "Platform Administration" : "Our Standards",
      description:
        user?.role === "admin"
          ? "Oversee users, categories, course moderation, orders, and platform analytics from your admin workspace."
          : "Clear categories, transparent pricing, verified instructor profiles, and responsive feedback through student reviews.",
      href:
        user?.role === "admin"
          ? "/dashboard?tab=course-reviews"
          : user
            ? "/dashboard"
            : "/register",
      cta:
        user?.role === "admin"
          ? "Moderate Courses"
          : user
            ? "Open Dashboard"
            : "Join LearnHub",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-3">
        {roles.map(({ icon: Icon, title, description, href, cta }) => (
          <Card
            key={title}
            className="flex flex-col justify-between border border-border/80 bg-white shadow-xs"
          >
            <CardContent className="flex flex-1 flex-col justify-between gap-6 p-6">
              <div className="space-y-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>

              <div>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={href} />}
                >
                  {cta}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function AboutBottomCTA() {
  const { user, isPending } = useAuth();
  const isLoggedIn = !isPending && Boolean(user);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-950 px-6 py-10 text-white shadow-lg sm:px-10 md:flex-row md:items-center">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">
            {isLoggedIn
              ? "Continue in your LearnHub workspace"
              : "Start your next chapter on LearnHub"}
          </h2>
          <p className="text-sm text-slate-300">
            {isLoggedIn
              ? `Signed in as ${user?.name ?? "User"} (${user?.role ?? "member"}). Jump back into your dashboard or browse courses.`
              : "Browse available courses or create an account in less than a minute."}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            nativeButton={false}
            render={<Link href="/courses" />}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Browse Courses
          </Button>
          {isLoggedIn ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard" />}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/register" />}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              Create Account
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
