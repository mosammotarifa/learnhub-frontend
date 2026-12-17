import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { FeaturedCourses } from "@/components/home/FeaturedCourses";
import { Button } from "@/components/ui/button";

const steps = [
  {
    number: "01",
    title: "Discover the right course",
    description:
      "Search and filter courses by category, difficulty level, and pricing to match your exact learning goals.",
  },
  {
    number: "02",
    title: "Learn at your own pace",
    description:
      "Follow structured sections and lessons anytime on your schedule with clear progress tracking.",
  },
  {
    number: "03",
    title: "Track & grow your skills",
    description:
      "Manage enrollments, wishlists, and orders from one unified dashboard as you build mastery.",
  },
];

const heroFeatures = [
  {
    icon: BookOpen,
    title: "Structured Courses",
    description: "Organized into clear sections and bite-sized lessons.",
  },
  {
    icon: GraduationCap,
    title: "Expert Instructors",
    description: "Reviewed teachers sharing practical, real-world skills.",
  },
  {
    icon: ShieldCheck,
    title: "Progress Dashboard",
    description: "Keep enrollments, wishlist, and orders in one place.",
  },
];

export default function HomePage() {
  return (
    <main className="flex-1 bg-slate-50/70">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.07)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Learn Without Limits
            </span>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Build real-world skills with{" "}
              <span className="text-indigo-400">expert-led</span> courses
            </h1>

            <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              LearnHub brings structured curriculum, vetted instructors, and
              seamless progress tracking together so you can focus on mastering
              what matters.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href="/courses" />}
                className="h-11 bg-indigo-600 px-6 text-white hover:bg-indigo-700"
              >
                <Compass className="h-4 w-4" />
                Explore Courses
              </Button>

              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<Link href="/register" />}
                className="h-11 border-white/20 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
                Self-paced access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
                Curated categories
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
                Student &amp; teacher workspaces
              </span>
            </div>
          </div>

          {/* Right Highlight Stack */}
          <div className="space-y-3 lg:col-span-5">
            {heroFeatures.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-white">
                    {title}
                  </h2>
                  <p className="text-sm leading-6 text-slate-300/85">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses & Categories */}
      <FeaturedCourses />

      {/* How It Works */}
      <section className="border-y border-border/70 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Simple Workflow
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              How LearnHub works
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              From finding your next topic to tracking every completed lesson.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-border/80 bg-slate-50/60 p-6"
              >
                <span className="inline-flex rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-slate-950 px-6 py-10 text-white shadow-lg sm:px-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to teach or learn on LearnHub?
            </h2>
            <p className="text-sm leading-6 text-slate-300 sm:text-base">
              Join as a student to explore courses, or apply to become an
              instructor and share your expertise with learners everywhere.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/courses" />}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Browse Courses
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/about" />}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              About LearnHub
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
