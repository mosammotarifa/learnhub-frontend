"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Menu, X } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
  getTopicsForRole,
  type DashboardTopicId,
} from "@/components/dashboard/dashboard-topics";
import { OverviewTopic } from "@/components/dashboard/topics/OverviewTopic";
import {
  StudentApplyTeacherTopic,
  StudentEnrollmentsTopic,
  StudentOrdersTopic,
  StudentPaymentsTopic,
  StudentWishlistTopic,
} from "@/components/dashboard/topics/StudentTopics";
import { TeacherCoursesTopic } from "@/components/dashboard/topics/TeacherTopics";
import { TeacherProfileTopic } from "@/components/dashboard/topics/TeacherProfileTopic";
import { AdminTeacherProfilesTopic } from "@/components/dashboard/topics/AdminTeacherProfilesTopic";
import {
  AdminApplicationsTopic,
  AdminCategoriesTopic,
  AdminCourseModerationTopic,
  AdminEnrollmentsTopic,
  AdminOrdersTopic,
  AdminPaymentsTopic,
  AdminUsersTopic,
} from "@/components/dashboard/topics/AdminTopics";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardShell() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isPending } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const topics = useMemo(() => getTopicsForRole(user?.role), [user?.role]);

  const tabParam = searchParams.get("tab") as DashboardTopicId | null;
  const activeTopic: DashboardTopicId = useMemo(() => {
    if (tabParam && topics.some((t) => t.id === tabParam)) {
      return tabParam;
    }
    return topics[0]?.id ?? "overview";
  }, [tabParam, topics]);

  const currentTopicMeta =
    topics.find((t) => t.id === activeTopic) ?? topics[0];

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  const handleSelectTopic = (topicId: DashboardTopicId) => {
    setMobileSidebarOpen(false);
    router.push(`/dashboard?tab=${topicId}`, { scroll: false });
  };

  if (isPending) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-3" />
        <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-9" />
      </div>
    );
  }

  if (!user) {
    return (
      <Card className="mx-auto max-w-md border bg-white text-center shadow-xs">
        <CardHeader>
          <CardTitle>Sign in required</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Please sign in to access your dashboard.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/login" />}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Go to login
          </Button>
        </CardContent>
      </Card>
    );
  }

  const renderTopicContent = () => {
    switch (activeTopic) {
      case "overview":
        return (
          <OverviewTopic user={user} onNavigateTopic={handleSelectTopic} />
        );
      case "enrollments":
        return <StudentEnrollmentsTopic />;
      case "wishlist":
        return <StudentWishlistTopic />;
      case "orders":
        return <StudentOrdersTopic />;
      case "payments":
        return <StudentPaymentsTopic />;
      case "apply-teacher":
        return <StudentApplyTeacherTopic user={user} />;
      case "my-courses":
        return <TeacherCoursesTopic user={user} />;
      case "teacher-profile":
        return <TeacherProfileTopic user={user} />;
      case "users":
        return <AdminUsersTopic />;
      case "applications":
        return <AdminApplicationsTopic />;
      case "teacher-profiles":
        return <AdminTeacherProfilesTopic />;
      case "course-reviews":
        return <AdminCourseModerationTopic />;
      case "categories":
        return <AdminCategoriesTopic />;
      case "admin-enrollments":
        return <AdminEnrollmentsTopic />;
      case "admin-orders":
        return <AdminOrdersTopic />;
      case "admin-payments":
        return <AdminPaymentsTopic />;
      default:
        return (
          <OverviewTopic user={user} onNavigateTopic={handleSelectTopic} />
        );
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Mobile Sidebar Toggle */}
      <div className="flex items-center justify-between rounded-2xl border border-border/80 bg-white px-4 py-3 lg:hidden">
        <span className="text-sm font-semibold text-slate-900">
          {currentTopicMeta.label}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileSidebarOpen((prev) => !prev)}
        >
          {mobileSidebarOpen ? (
            <>
              <X className="h-4 w-4" />
              Close Menu
            </>
          ) : (
            <>
              <Menu className="h-4 w-4" />
              Topics
            </>
          )}
        </Button>
      </div>

      {/* Sidebar */}
      <div
        className={`${
          mobileSidebarOpen ? "block" : "hidden"
        } lg:sticky lg:top-20 lg:col-span-3 lg:block`}
      >
        <DashboardSidebar
          user={user}
          topics={topics}
          activeTopic={activeTopic}
          onSelectTopic={handleSelectTopic}
        />
      </div>

      {/* Main Section */}
      <section className="space-y-6 lg:col-span-9">
        <header className="rounded-2xl border border-border/80 bg-white px-6 py-5 shadow-xs">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {currentTopicMeta.label}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {currentTopicMeta.description}
          </p>
        </header>

        <div>{renderTopicContent()}</div>
      </section>
    </div>
  );
}
