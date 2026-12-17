import Link from "next/link";
import { BookOpen, Compass, Home } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50/70 px-4 py-20">
      <div className="max-w-md space-y-5 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <BookOpen className="h-7 w-7" />
        </span>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            404 — Page Not Found
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            The link may be broken or the page may have moved. Head back home or
            explore available courses.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button
            nativeButton={false}
            render={<Link href="/" />}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/courses" />}
          >
            <Compass className="h-4 w-4" />
            Browse Courses
          </Button>
        </div>
      </div>
    </main>
  );
}
