"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  Save,
  Send,
} from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { ApiError } from "@/lib/api-client";
import { getEntityId } from "@/lib/response-utils";
import { teacherProfileService } from "@/services/teacher-profile.service";
import type { UserProfile } from "@/types/profile.type";
import type {
  CreateTeacherProfileBody,
  TeacherProfile,
} from "@/types/teacher-profile.type";
import {
  parseExpertiseList,
  teacherProfileSchema,
  type TeacherProfileFormValues,
} from "@/validations/teacher-profile.validation";

import { UserAvatar } from "@/components/shared/UserAvatar";
import {
  TopicErrorState,
  TopicLoadingSkeleton,
} from "@/components/dashboard/topics/TopicState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PROFILE_STATUS_STYLES: Record<
  string,
  { badge: string; label: string; description: string }
> = {
  approved: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
    label: "Approved",
    description:
      "Approved by admin! Your instructor profile is now visible to students.",
  },
  pending: {
    badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
    label: "Pending Admin Approval",
    description:
      "Submitted for review. Students will see your profile once an admin approves it.",
  },
  rejected: {
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
    label: "Rejected",
    description:
      "Your profile was rejected. Update the details below and resubmit for approval.",
  },
  draft: {
    badge: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
    label: "Draft (Not Submitted)",
    description:
      "Profile created! Click Submit for Approval so an admin can review and approve it.",
  },
};

function buildInitialValues(
  profile: TeacherProfile | null,
): TeacherProfileFormValues {
  return {
    headline: profile?.headline ?? "",
    bio: profile?.bio ?? "",
    expertiseText: profile?.expertise?.join(", ") ?? "",
    experienceYears:
      profile?.experienceYears !== undefined
        ? String(profile.experienceYears)
        : "0",
    qualifications: profile?.qualifications ?? "",
    website: profile?.socialLinks?.website ?? "",
    linkedin: profile?.socialLinks?.linkedin ?? "",
    github: profile?.socialLinks?.github ?? "",
    youtube: profile?.socialLinks?.youtube ?? "",
  };
}

function TeacherProfileEditor({
  user,
  profile,
  onRefresh,
}: {
  user: UserProfile;
  profile: TeacherProfile | null;
  onRefresh: () => void;
}) {
  const teacherId = getEntityId(user) || user.id;
  const [submittingReview, setSubmittingReview] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TeacherProfileFormValues>({
    resolver: zodResolver(teacherProfileSchema),
    defaultValues: buildInitialValues(profile),
  });

  const buildPayload = (
    values: TeacherProfileFormValues,
  ): CreateTeacherProfileBody => ({
    headline: values.headline.trim(),
    bio: values.bio.trim(),
    expertise: parseExpertiseList(values.expertiseText),
    experienceYears: Number(values.experienceYears),
    qualifications: values.qualifications.trim(),
    socialLinks: {
      website: values.website.trim() || null,
      linkedin: values.linkedin.trim() || null,
      github: values.github.trim() || null,
      youtube: values.youtube.trim() || null,
    },
  });

  const saveProfile = async (
    values: TeacherProfileFormValues,
    andSubmit: boolean,
  ) => {
    setServerError(null);
    const payload = buildPayload(values);

    try {
      if (profile) {
        const res = await teacherProfileService.updateMyProfile(payload);
        if (!andSubmit) {
          toast.success(res.message || "Teacher profile saved!");
        }
      } else {
        const res = await teacherProfileService.createMyProfile(payload);
        if (!andSubmit) {
          toast.success(
            res.message ||
              "Teacher profile created! Now click Submit for Approval.",
          );
        }
      }

      if (andSubmit) {
        const submitRes = await teacherProfileService.submitMyProfile();
        toast.success(
          submitRes.message ||
            "Teacher profile submitted for admin approval!",
        );
      }

      onRefresh();
    } catch (err) {
      if (err instanceof ApiError) {
        const msg = err.errors?.length
          ? `${err.message}: ${err.errors.map((e) => e.message).join(", ")}`
          : err.message;
        setServerError(msg);
        toast.error(msg);
        return;
      }
      const fallback = "Unable to save teacher profile.";
      setServerError(fallback);
      toast.error(fallback);
    }
  };

  const handleSubmitOnly = async () => {
    setSubmittingReview(true);
    setServerError(null);
    try {
      const res = await teacherProfileService.submitMyProfile();
      toast.success(res.message || "Submitted for admin approval!");
      onRefresh();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to submit profile for approval.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  const statusKey = profile ? (profile.status ?? "draft").toLowerCase() : "new";
  const statusMeta = PROFILE_STATUS_STYLES[statusKey];
  const canSubmitForApproval =
    !profile || profile.status === "draft" || profile.status === "rejected";

  // 3-step visual progress
  const step1Done = Boolean(profile);
  const step2Done =
    profile?.status === "pending" || profile?.status === "approved";
  const step3Done = profile?.status === "approved";

  return (
    <div className="space-y-5">
      {/* 3-Step Approval Workflow Guide */}
      <div className="grid gap-3 rounded-2xl border border-border/80 bg-white p-4 shadow-2xs sm:grid-cols-3">
        <div
          className={`flex items-center gap-3 rounded-xl p-3 ${
            step1Done ? "bg-emerald-50/70" : "bg-indigo-50/70"
          }`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              step1Done
                ? "bg-emerald-600 text-white"
                : "bg-indigo-600 text-white"
            }`}
          >
            1
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Create Profile
            </p>
            <p className="text-[11px] text-muted-foreground">
              {step1Done ? "Profile saved" : "Fill out your details"}
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-3 rounded-xl p-3 ${
            step2Done
              ? "bg-emerald-50/70"
              : step1Done
                ? "bg-indigo-50/70"
                : "bg-slate-50"
          }`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              step2Done
                ? "bg-emerald-600 text-white"
                : step1Done
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-300 text-slate-700"
            }`}
          >
            2
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Submit to Admin
            </p>
            <p className="text-[11px] text-muted-foreground">
              {step2Done
                ? "Submitted for review"
                : step1Done
                  ? "Ready to submit"
                  : "Create profile first"}
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-3 rounded-xl p-3 ${
            step3Done
              ? "bg-emerald-50/70"
              : profile?.status === "pending"
                ? "bg-amber-50/70"
                : "bg-slate-50"
          }`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              step3Done
                ? "bg-emerald-600 text-white"
                : profile?.status === "pending"
                  ? "bg-amber-500 text-white"
                  : "bg-slate-300 text-slate-700"
            }`}
          >
            3
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Admin Approval
            </p>
            <p className="text-[11px] text-muted-foreground">
              {step3Done
                ? "Visible to students"
                : profile?.status === "pending"
                  ? "Awaiting admin decision"
                  : "Public after approval"}
            </p>
          </div>
        </div>
      </div>

      {/* Header & Approval Status Card */}
      <Card className="border border-border/80 bg-white shadow-xs">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar
              name={user.name}
              src={user.image}
              className="size-16 text-lg"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {user.name}
                </h2>
                {statusMeta && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badge}`}
                  >
                    {statusMeta.label}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {statusMeta
                  ? statusMeta.description
                  : "Step 1: Create your instructor profile below, then submit it for admin approval."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {profile?.status === "approved" && teacherId && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href={`/teachers/${teacherId}`} />}
              >
                <ExternalLink className="h-4 w-4" />
                View Public Profile
              </Button>
            )}

            {profile &&
              (profile.status === "draft" || profile.status === "rejected") && (
                <Button
                  size="sm"
                  disabled={submittingReview || isSubmitting}
                  onClick={handleSubmitOnly}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {submittingReview ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Submit for Approval
                </Button>
              )}
          </div>
        </CardContent>
      </Card>

      {profile?.status === "rejected" && profile.rejectionReason && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Admin Rejection Reason</p>
            <p className="mt-0.5 text-xs">{profile.rejectionReason}</p>
          </div>
        </div>
      )}

      {profile?.status === "approved" && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          Your instructor profile is approved and visible to students on{" "}
          <Link href={`/teachers/${teacherId}`} className="underline">
            your public profile page
          </Link>
          .
        </div>
      )}

      {profile?.status === "pending" && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          <Clock className="h-4 w-4 shrink-0 text-amber-600" />
          Pending admin approval. Students cannot see your profile until an
          admin approves it.
        </div>
      )}

      {/* Teacher Profile Form */}
      <Card className="border border-border/80 bg-white shadow-xs">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold text-slate-900">
            {profile ? "Edit Teacher Profile" : "Create Teacher Profile"}
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-6">
          <form
            onSubmit={handleSubmit((values) => saveProfile(values, false))}
            className="space-y-5"
            noValidate
          >
            {serverError && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
              >
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="tp-headline">Headline</Label>
              <Input
                id="tp-headline"
                placeholder="e.g. Senior Full-Stack Engineer & TypeScript Instructor"
                aria-invalid={Boolean(errors.headline)}
                {...register("headline")}
              />
              {errors.headline && (
                <p className="text-xs text-destructive">
                  {errors.headline.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="tp-expertise">
                  Expertise (comma or line separated)
                </Label>
                <Input
                  id="tp-expertise"
                  placeholder="React, Next.js, Node.js, MongoDB"
                  aria-invalid={Boolean(errors.expertiseText)}
                  {...register("expertiseText")}
                />
                {errors.expertiseText && (
                  <p className="text-xs text-destructive">
                    {errors.expertiseText.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tp-experienceYears">Years of Experience</Label>
                <Input
                  id="tp-experienceYears"
                  type="number"
                  min="0"
                  aria-invalid={Boolean(errors.experienceYears)}
                  {...register("experienceYears")}
                />
                {errors.experienceYears && (
                  <p className="text-xs text-destructive">
                    {errors.experienceYears.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tp-qualifications">Qualifications</Label>
              <Input
                id="tp-qualifications"
                placeholder="e.g. B.Sc. in Computer Science, 5+ years teaching"
                aria-invalid={Boolean(errors.qualifications)}
                {...register("qualifications")}
              />
              {errors.qualifications && (
                <p className="text-xs text-destructive">
                  {errors.qualifications.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tp-bio">Instructor Bio</Label>
              <textarea
                id="tp-bio"
                rows={4}
                placeholder="Tell students about your teaching philosophy, projects, and background..."
                aria-invalid={Boolean(errors.bio)}
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                {...register("bio")}
              />
              {errors.bio && (
                <p className="text-xs text-destructive">{errors.bio.message}</p>
              )}
            </div>

            {/* Social Links */}
            <div className="space-y-3 rounded-xl border border-border/70 bg-slate-50/60 p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <Globe className="h-3.5 w-3.5" />
                Social Links (optional)
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="tp-website" className="text-xs">
                    Website
                  </Label>
                  <Input
                    id="tp-website"
                    type="url"
                    placeholder="https://yoursite.com"
                    className="bg-white"
                    aria-invalid={Boolean(errors.website)}
                    {...register("website")}
                  />
                  {errors.website && (
                    <p className="text-xs text-destructive">
                      {errors.website.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="tp-linkedin" className="text-xs">
                    LinkedIn
                  </Label>
                  <Input
                    id="tp-linkedin"
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    className="bg-white"
                    aria-invalid={Boolean(errors.linkedin)}
                    {...register("linkedin")}
                  />
                  {errors.linkedin && (
                    <p className="text-xs text-destructive">
                      {errors.linkedin.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="tp-github" className="text-xs">
                    GitHub
                  </Label>
                  <Input
                    id="tp-github"
                    type="url"
                    placeholder="https://github.com/..."
                    className="bg-white"
                    aria-invalid={Boolean(errors.github)}
                    {...register("github")}
                  />
                  {errors.github && (
                    <p className="text-xs text-destructive">
                      {errors.github.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="tp-youtube" className="text-xs">
                    YouTube
                  </Label>
                  <Input
                    id="tp-youtube"
                    type="url"
                    placeholder="https://youtube.com/@..."
                    className="bg-white"
                    aria-invalid={Boolean(errors.youtube)}
                    {...register("youtube")}
                  />
                  {errors.youtube && (
                    <p className="text-xs text-destructive">
                      {errors.youtube.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-border/60 pt-4">
              <Button
                type="submit"
                variant={canSubmitForApproval ? "outline" : "default"}
                disabled={isSubmitting || submittingReview}
                className={
                  canSubmitForApproval
                    ? ""
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {profile ? "Save Draft" : "Create Profile"}
                  </>
                )}
              </Button>

              {canSubmitForApproval && (
                <Button
                  type="button"
                  disabled={isSubmitting || submittingReview}
                  onClick={handleSubmit((values) => saveProfile(values, true))}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {profile
                        ? "Save & Submit for Approval"
                        : "Create & Submit for Approval"}
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function TeacherProfileTopic({ user }: { user: UserProfile }) {
  const router = useRouter();
  const fetcher = useCallback(() => teacherProfileService.getMyProfile(), []);
  const {
    data: profile,
    loading,
    error,
    reload,
  } = useAsyncData<TeacherProfile | null>(
    fetcher,
    null,
    "Unable to load your teacher profile.",
  );

  const handleRefresh = useCallback(() => {
    reload();
    router.refresh();
  }, [reload, router]);

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;

  const editorKey = profile
    ? `${getEntityId(profile)}-${profile.updatedAt ?? ""}-${profile.status}`
    : "new-profile";

  return (
    <TeacherProfileEditor
      key={editorKey}
      user={user}
      profile={profile}
      onRefresh={handleRefresh}
    />
  );
}
