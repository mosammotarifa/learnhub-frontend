"use client";

import Link from "next/link";
import { ArrowRight, Compass, LayoutDashboard } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function HomeHeroActions() {
  const { user, isPending } = useAuth();
  const isLoggedIn = !isPending && Boolean(user);

  return (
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

      {isLoggedIn ? (
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/dashboard" />}
          className="h-11 border-white/20 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white"
        >
          <LayoutDashboard className="h-4 w-4" />
          Go to Dashboard
        </Button>
      ) : (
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
      )}
    </div>
  );
}
