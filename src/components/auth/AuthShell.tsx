import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, BookOpen, type LucideIcon } from "lucide-react";

export interface AuthHighlight {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface AuthShellProps {
  mode: "login" | "register";
  badge: string;
  headline: string;
  description: string;
  highlights: AuthHighlight[];
  footnote: string;
  formTitle: string;
  formSubtitle: string;
  wide?: boolean;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({
  mode,
  badge,
  headline,
  description,
  highlights,
  footnote,
  formTitle,
  formSubtitle,
  wide = false,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-slate-50 text-foreground lg:grid lg:grid-cols-12 lg:p-4">
      {/* Left Showcase Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-slate-950 p-10 text-white shadow-xl lg:col-span-5 lg:flex xl:p-12">
        {/* Subtle architectural grid & ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
        />

        {/* Brand */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-300">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">
              Learn<span className="text-indigo-400">Hub</span>
            </span>
          </Link>
        </div>

        {/* Editorial Copy & Highlights */}
        <div className="relative z-10 my-auto space-y-8 py-10">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
              {badge}
            </span>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
              {headline}
            </h1>

            <p className="max-w-md text-sm leading-6 text-slate-300/85 xl:text-base xl:leading-7">
              {description}
            </p>
          </div>

          <div className="space-y-3">
            {highlights.map(({ icon: Icon, title, description: itemDesc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-white">{title}</p>
                  <p className="text-xs leading-5 text-slate-400">{itemDesc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Note */}
        <p className="relative z-10 border-t border-white/10 pt-5 text-xs text-slate-400">
          {footnote}
        </p>
      </aside>

      {/* Right Form Workspace */}
      <section className="flex min-h-screen flex-col justify-between px-5 py-6 sm:px-10 lg:col-span-7 lg:min-h-0 lg:px-12 lg:py-8">
        {/* Top Navigation Bar */}
        <div className="mx-auto flex w-full max-w-md items-center justify-between lg:max-w-lg">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>

          <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight">
              Learn<span className="text-indigo-600">Hub</span>
            </span>
          </Link>
        </div>

        {/* Center Card */}
        <div
          className={`mx-auto my-auto w-full py-8 ${
            wide ? "max-w-lg" : "max-w-md"
          }`}
        >
          <div className="mb-6 space-y-2 text-center sm:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formTitle}
            </h2>
            <p className="text-sm text-muted-foreground">{formSubtitle}</p>
          </div>

          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mb-6 grid grid-cols-2 rounded-xl border border-border/80 bg-slate-100 p-1"
          >
            <Link
              href="/login"
              role="tab"
              aria-selected={mode === "login"}
              className={`rounded-lg py-2 text-center text-sm font-medium transition-all ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign in
            </Link>
            <Link
              href="/register"
              role="tab"
              aria-selected={mode === "register"}
              className={`rounded-lg py-2 text-center text-sm font-medium transition-all ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create account
            </Link>
          </div>

          {/* Form Surface */}
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-sm sm:p-7">
            {children}
          </div>

          {footer && <div className="mt-6">{footer}</div>}
        </div>

        {/* Subtle Bottom Spacer / Copyright */}
        <p className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} LearnHub. All rights reserved.
        </p>
      </section>
    </main>
  );
}
