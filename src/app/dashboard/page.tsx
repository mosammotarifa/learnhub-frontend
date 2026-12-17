import { Suspense } from "react";
import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <main className="flex-1 bg-slate-50/70 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-3" />
              <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-9" />
            </div>
          }
        >
          <DashboardShell />
        </Suspense>
      </div>
    </main>
  );
}
