import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn more about LearnHub's mission, how our platform supports students and instructors, and our commitment to quality learning.",
};

const pillars = [
  {
    icon: BookOpen,
    title: "Structured Curriculum",
    description:
      "Every course is organized into logical sections and lessons so learners always know what comes next.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed Instructors",
    description:
      "Teacher applications and submitted courses go through review before publication to keep quality high.",
  },
  {
    icon: Layers,
    title: "Self-Paced Progress",
    description:
      "Track completed lessons, bookmark courses to your wishlist, and pick up anytime without rigid deadlines.",
  },
  {
    icon: Users,
    title: "Dedicated Workspaces",
    description:
      "Students, teachers, and administrators each get focused dashboard tools tailored to what they need.",
  },
];

const roles = [
  {
    icon: Compass,
    title: "For Students",
    description:
      "Browse categorized courses, save favorites to your wishlist, enroll securely, and monitor lesson progress from your dashboard.",
    href: "/courses",
    cta: "Explore Courses",
  },
  {
    icon: GraduationCap,
    title: "For Teachers",
    description:
      "Apply to become an instructor, build multi-section courses, submit drafts for review, and publish to learners worldwide.",
    href: "/dashboard?tab=apply-teacher",
    cta: "Become a Teacher",
  },
  {
    icon: Target,
    title: "Our Standards",
    description:
      "Clear categories, transparent pricing, verified instructor profiles, and responsive feedback through student reviews.",
    href: "/register",
    cta: "Join LearnHub",
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1 bg-slate-50/70">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.07)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            About LearnHub
          </span>

          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Empowering lifelong learners and passionate instructors
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            LearnHub is built to make high-quality, structured online education
            simple to discover, pleasant to follow, and rewarding to teach.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border border-border/80 bg-white shadow-xs">
            <CardContent className="space-y-3 p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Our Mission
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Practical skills within reach
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                We believe learning works best when courses are well-structured,
                focused on real-world capability, and accessible on your own
                schedule. LearnHub removes clutter so students can focus on
                understanding and building.
              </p>
            </CardContent>
          </Card>

          <Card className="border border-border/80 bg-white shadow-xs">
            <CardContent className="space-y-3 p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Our Approach
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Quality-first instruction
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Every instructor application and course submission is reviewed
                before going live. By combining clear curriculum tools for
                teachers with progress tracking for students, both sides stay
                aligned.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="border-y border-border/70 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Platform Pillars
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              What makes LearnHub different
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-border/80 bg-slate-50/60 p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Breakdown */}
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

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-950 px-6 py-10 text-white shadow-lg sm:px-10 md:flex-row md:items-center">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">
              Start your next chapter on LearnHub
            </h2>
            <p className="text-sm text-slate-300">
              Browse available courses or create an account in less than a
              minute.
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
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/register" />}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              Create Account
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
