"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, GraduationCap, Search } from "lucide-react";

import { useAsyncData } from "@/hooks/use-async-data";
import { getItemKey } from "@/lib/response-utils";
import { teacherProfileService } from "@/services/teacher-profile.service";
import type { TeacherProfile } from "@/types/teacher-profile.type";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function TeachersDirectory() {
  const [search, setSearch] = useState("");

  const fetcher = useCallback(
    async () => (await teacherProfileService.getPublicProfiles(50)).items,
    [],
  );

  const {
    data: profiles,
    loading,
    error,
    reload,
  } = useAsyncData<TeacherProfile[]>(
    fetcher,
    [],
    "Unable to load instructors.",
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      const name = String(p.user?.name ?? "").toLowerCase();
      const headline = String(p.headline ?? "").toLowerCase();
      const skills = (p.expertise ?? []).join(" ").toLowerCase();
      return !q || name.includes(q) || headline.includes(q) || skills.includes(q);
    });
  }, [profiles, search]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-slate-950 px-6 py-10 text-white shadow-lg sm:px-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300">
          <GraduationCap className="h-3.5 w-3.5" />
          Instructors
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Meet LearnHub Instructors
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          Explore approved instructors, their specialties, credentials, and
          published courses.
        </p>
      </section>

      <div className="relative max-w-md">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search instructors by name, headline, or skill..."
          className="h-10 bg-white pl-9.5"
        />
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <Card className="border bg-white py-10 text-center shadow-xs">
          <CardContent className="space-y-3">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={reload}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="border bg-white py-12 text-center shadow-xs">
          <CardContent className="space-y-2">
            <GraduationCap className="mx-auto h-9 w-9 text-muted-foreground/60" />
            <h2 className="text-base font-semibold text-slate-900">
              No approved instructors found
            </h2>
            <p className="text-xs text-muted-foreground">
              Approved instructor profiles will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((profile, idx) => {
            const name = profile.user?.name ?? "LearnHub Instructor";
            return (
              <Card
                key={getItemKey(profile, idx, "dir-teacher")}
                className="flex flex-col justify-between border border-border/80 bg-white shadow-xs transition-shadow hover:shadow-md"
              >
                <CardContent className="flex flex-1 flex-col justify-between gap-4 p-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={name}
                        src={profile.user?.image}
                        className="size-12"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-slate-900">
                          {name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {profile.experienceYears} yrs experience
                        </p>
                      </div>
                    </div>

                    <p className="text-sm font-medium text-indigo-700">
                      {profile.headline}
                    </p>

                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {profile.bio}
                    </p>

                    {profile.expertise && profile.expertise.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {profile.expertise.slice(0, 4).map((skill, sIdx) => (
                          <span
                            key={`${skill}-${sIdx}`}
                            className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href={`/teachers/${profile.userId}`} />}
                  >
                    View Instructor Profile
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
