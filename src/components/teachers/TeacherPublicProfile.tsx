"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Clock,
  Globe,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";

import { useAsyncData } from "@/hooks/use-async-data";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/api-client";
import { getEntityId, getItemKey, unwrapData } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import { teacherProfileService } from "@/services/teacher-profile.service";
import type { Course } from "@/types/course.type";
import type { AdminUserItem } from "@/types/dashboard.type";
import type { TeacherProfile } from "@/types/teacher-profile.type";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TeacherPublicData {
  name: string;
  image: string | null;
  email?: string;
  status?: string;
  teacherProfile: TeacherProfile | null;
  courses: Course[];
}

export function TeacherPublicProfile({ teacherId }: { teacherId: string }) {
  const { user } = useAuth();

  const fetcher = useCallback(async (): Promise<TeacherPublicData> => {
    const isSelf = user?.id === teacherId || getEntityId(user) === teacherId;

    const [coursesRes, publicProfilesRes, adminProfilesRes, myProfile, adminUser] =
      await Promise.all([
        courseService
          .getPublishedCourses({ page: 1, limit: 100 })
          .catch(() => ({ items: [] as Course[] })),
        teacherProfileService
          .getPublicProfiles(100)
          .catch(() => ({ items: [] as TeacherProfile[] })),
        user?.role === "admin"
          ? teacherProfileService
              .getAdminAllProfiles()
              .catch(() => ({ items: [] as TeacherProfile[] }))
          : Promise.resolve({ items: [] as TeacherProfile[] }),
        isSelf && user?.role === "teacher"
          ? teacherProfileService.getMyProfile().catch(() => null)
          : Promise.resolve(null),
        user?.role === "admin"
          ? apiRequest<unknown>(`/admin/users/${teacherId}`)
              .then((res) => unwrapData<AdminUserItem>(res))
              .catch(() => null)
          : Promise.resolve(null),
      ]);

    const matchProfile = (list: TeacherProfile[]) =>
      list.find(
        (p) => p.userId === teacherId || getEntityId(p) === teacherId,
      ) ?? null;

    const teacherProfile =
      myProfile ??
      matchProfile(adminProfilesRes.items) ??
      matchProfile(publicProfilesRes.items);

    const resolvedUserId = teacherProfile?.userId || teacherId;

    const teacherCourses = coursesRes.items.filter((c) => {
      const tId =
        c.teacherId || getEntityId(c.teacher) || getEntityId(c.instructor);
      return tId === resolvedUserId || tId === teacherId;
    });

    const sampleTeacher =
      teacherCourses[0]?.teacher ?? teacherCourses[0]?.instructor;

    return {
      name:
        teacherProfile?.user?.name ??
        adminUser?.name ??
        sampleTeacher?.name ??
        (isSelf ? user?.name : undefined) ??
        "LearnHub Instructor",
      image:
        teacherProfile?.user?.image ??
        adminUser?.image ??
        sampleTeacher?.image ??
        (isSelf ? user?.image : null) ??
        null,
      email:
        teacherProfile?.user?.email ??
        adminUser?.email ??
        (isSelf ? user?.email : undefined),
      status:
        teacherProfile?.status ??
        adminUser?.status ??
        (isSelf ? user?.status : undefined),
      teacherProfile,
      courses: teacherCourses,
    };
  }, [teacherId, user]);

  const {
    data: data,
    loading,
    error,
    reload,
  } = useAsyncData<TeacherPublicData>(
    fetcher,
    {
      name: "LearnHub Instructor",
      image: null,
      teacherProfile: null,
      courses: [],
    },
    "Unable to load teacher profile.",
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-3xl bg-white" />
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mx-auto max-w-lg border bg-white py-10 text-center shadow-xs">
        <CardContent className="space-y-4">
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button variant="outline" onClick={reload}>
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const tp = data.teacherProfile;
  const isViewerAdminOrSelf =
    user?.role === "admin" ||
    user?.id === teacherId ||
    getEntityId(user) === teacherId;

  if (!tp && !isViewerAdminOrSelf) {
    return (
      <Card className="mx-auto max-w-lg border bg-white py-12 text-center shadow-xs">
        <CardContent className="space-y-4">
          <GraduationCap className="mx-auto h-10 w-10 text-muted-foreground/60" />
          <h1 className="text-xl font-bold text-slate-900">
            Instructor profile not available
          </h1>
          <p className="text-sm text-muted-foreground">
            This teacher&apos;s profile has not been approved for public viewing
            yet.
          </p>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/courses" />}
          >
            Back to Courses
          </Button>
        </CardContent>
      </Card>
    );
  }

  const socialEntries = tp?.socialLinks
    ? (
        [
          ["Website", tp.socialLinks.website],
          ["LinkedIn", tp.socialLinks.linkedin],
          ["GitHub", tp.socialLinks.github],
          ["YouTube", tp.socialLinks.youtube],
        ] as Array<[string, string | null | undefined]>
      ).filter(([, url]) => Boolean(url))
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses
        </Link>
        <Link
          href="/teachers"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          All Instructors
        </Link>
      </div>

      {/* Teacher Hero Card */}
      <section className="overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-lg sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-5">
            <UserAvatar
              name={data.name}
              src={data.image}
              className="size-20 border-2 border-indigo-400/40 text-2xl"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-0.5 text-xs font-medium text-indigo-300">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Instructor Profile
                </span>
                {data.status && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs capitalize text-slate-200">
                    <ShieldCheck className="h-3 w-3 text-emerald-400" />
                    {data.status}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {data.name}
              </h1>

              {tp?.headline && (
                <p className="max-w-2xl text-sm font-medium text-indigo-200 sm:text-base">
                  {tp.headline}
                </p>
              )}

              {data.email && (
                <p className="text-xs text-slate-400">{data.email}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 gap-3">
            {tp?.experienceYears !== undefined && (
              <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-center">
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Experience
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {tp.experienceYears} yrs
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-center">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Courses
              </p>
              <p className="mt-1 text-2xl font-bold text-white">
                {data.courses.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Instructor Bio, Expertise, Qualifications & Social Links */}
      {tp && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="border border-border/80 bg-white shadow-xs lg:col-span-8">
            <CardHeader>
              <CardTitle className="text-base">About {data.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                {tp.bio}
              </p>

              {tp.expertise && tp.expertise.length > 0 && (
                <div className="space-y-2 border-t pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Areas of Expertise
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {tp.expertise.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border border-border/80 bg-white shadow-xs lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">Credentials &amp; Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2.5 text-sm">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Qualifications
                  </p>
                  <p className="mt-0.5 text-slate-800">{tp.qualifications}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-sm">
                <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Teaching Experience
                  </p>
                  <p className="mt-0.5 text-slate-800">
                    {tp.experienceYears} years
                  </p>
                </div>
              </div>

              {socialEntries.length > 0 && (
                <div className="space-y-2 border-t pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Connect
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {socialEntries.map(([label, url]) => (
                      <a
                        key={label}
                        href={url as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Published Courses by this Teacher */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Courses by {data.name}
        </h2>

        {data.courses.length === 0 ? (
          <Card className="border bg-white py-12 text-center shadow-xs">
            <CardContent className="space-y-2">
              <BookOpen className="mx-auto h-9 w-9 text-muted-foreground/60" />
              <p className="text-sm font-medium text-slate-900">
                No published courses found for this instructor yet
              </p>
              <p className="text-xs text-muted-foreground">
                Published courses created by this instructor will appear here.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.courses.map((course, index) => {
              const isFree = Number(course.price) === 0;
              return (
                <Card
                  key={getItemKey(course, index, "teacher-pub-course")}
                  className="group flex flex-col overflow-hidden border border-border/80 bg-white pt-0 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                    {course.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 text-indigo-300">
                        <BookOpen className="h-9 w-9 opacity-80" />
                      </div>
                    )}
                  </div>

                  <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {course.category?.name && (
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                            {course.category.name}
                          </span>
                        )}
                        {course.level && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                            {course.level}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/courses/${course.slug}`}
                        className="block text-base font-semibold leading-snug text-slate-900 transition-colors hover:text-indigo-600"
                      >
                        {course.title}
                      </Link>

                      {(course.subtitle || course.description) && (
                        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {course.subtitle || course.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-border/60 pt-3">
                      <div>
                        {course.duration ? (
                          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {course.duration} mins
                          </p>
                        ) : null}
                        <p className="text-base font-bold text-slate-900">
                          {isFree
                            ? "Free"
                            : `$${Number(course.price).toFixed(2)}`}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        nativeButton={false}
                        render={<Link href={`/courses/${course.slug}`} />}
                      >
                        View Course
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
