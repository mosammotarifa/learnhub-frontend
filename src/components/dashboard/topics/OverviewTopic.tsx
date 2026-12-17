"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Clock,
  Compass,
  GraduationCap,
  UserRound,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAsyncData } from "@/hooks/use-async-data";
import {
  extractApplicationFromOverview,
  getStoredTeacherApplication,
  type StoredTeacherApplication,
} from "@/lib/teacher-application-storage";
import { dashboardService } from "@/services/dashboard.service";
import type { DashboardOverviewData } from "@/types/dashboard.type";
import type { UserProfile } from "@/types/profile.type";
import type { DashboardTopicId } from "@/components/dashboard/dashboard-topics";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface OverviewTopicProps {
  user: UserProfile;
  onNavigateTopic: (topicId: DashboardTopicId) => void;
}

function formatMetricLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export function OverviewTopic({ user, onNavigateTopic }: OverviewTopicProps) {
  const fetchOverview = useCallback(
    () => dashboardService.getOverview(user.role),
    [user.role],
  );

  const {
    data,
    loading: isLoading,
    error,
  } = useAsyncData<DashboardOverviewData | null>(
    fetchOverview,
    null,
    "Unable to load dashboard overview.",
  );

  const fetchStoredApp = useCallback(async () => {
    if (user.role !== "student") return null;
    return getStoredTeacherApplication(user);
  }, [user]);

  const { data: storedApplication } = useAsyncData<StoredTeacherApplication | null>(
    fetchStoredApp,
    null,
    "Unable to read stored application.",
  );

  const studentApplication =
    user.role === "student"
      ? extractApplicationFromOverview(data) ?? storedApplication
      : null;

  const flatMetrics: Array<{ key: string; label: string; value: string | number }> =
    [];
  const chartData: Array<{ name: string; value: number }> = [];

  if (data && typeof data === "object") {
    const source =
      typeof data.stats === "object" && data.stats !== null
        ? (data.stats as Record<string, unknown>)
        : typeof data.summary === "object" && data.summary !== null
          ? (data.summary as Record<string, unknown>)
          : data;

    for (const [key, value] of Object.entries(source)) {
      if (typeof value === "number" || typeof value === "string") {
        const label = formatMetricLabel(key);
        flatMetrics.push({ key, label, value });

        if (typeof value === "number" && !Number.isNaN(value)) {
          chartData.push({ name: label, value });
        }
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <Card className="overflow-hidden border-0 bg-slate-950 text-white shadow-md">
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">
              {user.role} Workspace
            </p>
            <h2 className="text-2xl font-bold tracking-tight">
              Welcome back, {user.name}
            </h2>
            <p className="text-sm text-slate-300">
              Select any topic from the sidebar to manage your{" "}
              {user.role === "admin"
                ? "platform operations"
                : user.role === "teacher"
                  ? "courses and teaching activity"
                  : "enrollments, wishlist, and orders"}
              .
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              nativeButton={false}
              render={<Link href="/courses" />}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Compass className="h-4 w-4" />
              Browse Courses
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/profile" />}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <UserRound className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Grid & Analytics Chart */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-2xl border bg-white"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border bg-white" />
        </div>
      ) : error ? (
        <Card className="border bg-white shadow-xs">
          <CardContent className="py-6 text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      ) : (
        <>
          {flatMetrics.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {flatMetrics.slice(0, 6).map((metric) => (
                <Card
                  key={metric.key}
                  className="border border-border/80 bg-white shadow-xs"
                >
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {metric.label}
                    </CardTitle>
                    <BarChart3 className="h-4 w-4 text-indigo-600" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold text-slate-900">
                      {metric.value}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {chartData.length > 0 && (
            <Card className="border border-border/80 bg-white shadow-xs">
              <CardHeader>
                <CardTitle className="text-base">Analytics Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData.slice(0, 8)}
                      margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        axisLine={{ stroke: "#cbd5e1" }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        axisLine={{ stroke: "#cbd5e1" }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          borderColor: "#e2e8f0",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="value"
                        fill="#4f46e5"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Student Pending / Reviewed Teacher Application Notice */}
      {user.role === "student" && studentApplication && (
        <Card
          className={`shadow-xs ${
            studentApplication.status === "rejected"
              ? "border border-rose-200/80 bg-rose-50/60"
              : studentApplication.status === "approved"
                ? "border border-emerald-200/80 bg-emerald-50/60"
                : "border border-amber-200/80 bg-amber-50/60"
          }`}
        >
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  studentApplication.status === "rejected"
                    ? "bg-rose-100 text-rose-700"
                    : studentApplication.status === "approved"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                }`}
              >
                <Clock className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    Teacher Application
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      studentApplication.status === "rejected"
                        ? "bg-rose-100 text-rose-800"
                        : studentApplication.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {studentApplication.status === "rejected"
                      ? "Rejected"
                      : studentApplication.status === "approved"
                        ? "Approved"
                        : "Pending Review"}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {studentApplication.status === "rejected"
                    ? "Your previous teacher application was reviewed. Check feedback or submit an updated request."
                    : studentApplication.status === "approved"
                      ? "Your teacher application has been approved! Open the application tab to refresh your Teacher workspace."
                      : "Your instructor request has been submitted and is waiting for admin approval."}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => onNavigateTopic("apply-teacher")}
              className="shrink-0 bg-white"
            >
              <GraduationCap className="h-4 w-4 text-indigo-600" />
              View Application
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Role Quick Shortcuts */}
      <Card className="border border-border/80 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {user.role === "student" && (
            <>
              <button
                type="button"
                onClick={() => onNavigateTopic("enrollments")}
                className="flex items-center justify-between rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    My Enrollments
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Continue your active courses
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTopic("wishlist")}
                className="flex items-center justify-between rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Saved Wishlist
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Review courses you bookmarked
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTopic("apply-teacher")}
                className="flex items-center justify-between rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-slate-50 sm:col-span-2"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {studentApplication
                      ? "Teacher Application Status"
                      : "Become a Teacher"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {studentApplication
                      ? `Current status: ${studentApplication.status}`
                      : "Apply for instructor approval to publish courses"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </>
          )}

          {user.role === "teacher" && (
            <>
              <button
                type="button"
                onClick={() => onNavigateTopic("my-courses")}
                className="flex items-center justify-between rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Manage My Courses
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Edit courses, build curriculum, publish or archive
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTopic("teacher-profile")}
                className="flex items-center justify-between rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Teacher Profile
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Create, update, or submit your instructor profile
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </>
          )}

          {user.role === "admin" && (
            <>
              <button
                type="button"
                onClick={() => onNavigateTopic("applications")}
                className="flex items-center justify-between rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Teacher Applications
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Approve or reject new instructors
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTopic("teacher-profiles")}
                className="flex items-center justify-between rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Teacher Profiles
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Approve or reject public instructor profiles
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
