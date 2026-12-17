"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api-client";
import {
  normalizeTeacherApplication,
  saveStoredTeacherApplication,
} from "@/lib/teacher-application-storage";
import { registerSchema } from "@/validations/auth.validation";
import { parseExpertiseList } from "@/validations/teacher-profile.validation";
import { authService } from "@/services/auth.service";
import { dashboardService } from "@/services/dashboard.service";
import type { RegisterInput } from "@/types/auth.type";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const formSchema = registerSchema
  .extend({
    confirmPassword: z.string().min(1, "Please confirm your password"),
    accountType: z.enum(["student", "teacher"]),
    expertiseText: z.string().trim().optional(),
    experienceYears: z.string().trim().optional(),
    qualifications: z.string().trim().optional(),
    bio: z.string().trim().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .superRefine((data, ctx) => {
    if (data.accountType === "teacher") {
      const skills = parseExpertiseList(data.expertiseText ?? "");
      if (skills.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["expertiseText"],
          message: "Add at least 1 area of expertise",
        });
      } else if (skills.length > 10) {
        ctx.addIssue({
          code: "custom",
          path: ["expertiseText"],
          message: "You can add up to 10 expertise areas",
        });
      }

      if (
        data.experienceYears === undefined ||
        data.experienceYears === "" ||
        Number.isNaN(Number(data.experienceYears)) ||
        Number(data.experienceYears) < 0
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["experienceYears"],
          message: "Years of experience must be 0 or greater",
        });
      }

      if (!data.qualifications || data.qualifications.length < 10) {
        ctx.addIssue({
          code: "custom",
          path: ["qualifications"],
          message: "Qualifications must be at least 10 characters",
        });
      }

      if (!data.bio || data.bio.length < 30) {
        ctx.addIssue({
          code: "custom",
          path: ["bio"],
          message: "Bio must be at least 30 characters",
        });
      }
    }
  });

type FormValues = z.infer<typeof formSchema>;

export function RegisterForm({
  defaultAccountType = "student",
}: {
  defaultAccountType?: "student" | "teacher";
}) {
  const router = useRouter();
  const { refetch } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      accountType: defaultAccountType,
      expertiseText: "",
      experienceYears: "1",
      qualifications: "",
      bio: "",
    },
  });

  const accountType =
    useWatch({ control, name: "accountType" }) ?? defaultAccountType;
  const passwordValue = useWatch({ control, name: "password" }) ?? "";
  const confirmPasswordValue =
    useWatch({ control, name: "confirmPassword" }) ?? "";
  const expertiseTextValue = useWatch({ control, name: "expertiseText" }) ?? "";
  const qualificationsValue =
    useWatch({ control, name: "qualifications" }) ?? "";
  const bioValue = useWatch({ control, name: "bio" }) ?? "";

  const parsedSkills = parseExpertiseList(expertiseTextValue);
  const qualificationsLength = qualificationsValue.trim().length;
  const bioLength = bioValue.trim().length;
  const hasMinLength = passwordValue.length >= 8;
  const passwordsMatch =
    passwordValue.length > 0 && passwordValue === confirmPasswordValue;

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    if (!process.env.NEXT_PUBLIC_AUTH_URL) {
      const msg =
        "NEXT_PUBLIC_AUTH_URL is not configured in this deployment.";
      setServerError(msg);
      toast.error(msg);
      return;
    }

    try {
      const input: RegisterInput = {
        name: values.name,
        email: values.email,
        password: values.password,
      };

      const result = await authService.register(input);

      if (result.error) {
        const msg = result.error.message || "Registration failed";
        setServerError(msg);
        toast.error(msg);
        return;
      }

      if (values.accountType === "teacher") {
        const applicationPayload = {
          expertise: parseExpertiseList(values.expertiseText ?? ""),
          experienceYears: Number(values.experienceYears ?? 0),
          qualifications: (values.qualifications ?? "").trim(),
          bio: (values.bio ?? "").trim(),
        };

        try {
          const appRes =
            await dashboardService.submitTeacherApplication(applicationPayload);
          const storedApplication = normalizeTeacherApplication(appRes.data, {
            ...applicationPayload,
            status: "pending",
            submittedAt: new Date().toISOString(),
          });
          if (storedApplication) {
            saveStoredTeacherApplication(
              {
                id: result.data?.user?.id,
                email: values.email,
              },
              storedApplication,
            );
          }

          toast.success(
            "Teacher account created & application submitted for admin approval!",
          );
          await refetch();
          router.push("/dashboard?tab=apply-teacher");
          router.refresh();
          return;
        } catch (appErr) {
          const appMsg =
            appErr instanceof ApiError
              ? appErr.errors?.length
                ? `${appErr.message}: ${appErr.errors.map((e) => e.message).join(", ")}`
                : appErr.message
              : "Account created, but teacher application could not be submitted yet.";
          toast.warning(
            `${appMsg} You can submit your teacher application from the dashboard.`,
          );
          await refetch();
          router.push("/dashboard?tab=apply-teacher");
          router.refresh();
          return;
        }
      }

      toast.success("Account created successfully!");
      await refetch();
      router.push("/");
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Unable to create your account. Please try again.";
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {/* Account Type Selector */}
      <div className="space-y-2">
        <Label className="text-slate-700">Choose account type</Label>
        <div
          role="radiogroup"
          aria-label="Account type"
          className="grid grid-cols-2 gap-2.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={accountType === "student"}
            onClick={() => setValue("accountType", "student")}
            className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all ${
              accountType === "student"
                ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-1 ring-indigo-600/20"
                : "border-border bg-slate-50/70 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <User className="h-3.5 w-3.5 text-indigo-600" />
              User / Student
            </span>
            <span className="text-[11px] text-muted-foreground">
              Browse &amp; enroll in courses
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={accountType === "teacher"}
            onClick={() => setValue("accountType", "teacher")}
            className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all ${
              accountType === "teacher"
                ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-1 ring-indigo-600/20"
                : "border-border bg-slate-50/70 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
              Teacher Account
            </span>
            <span className="text-[11px] text-muted-foreground">
              Create account &amp; apply
            </span>
          </button>
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
        >
          {serverError}
        </div>
      )}

      {/* Account Credentials */}
      <div className="space-y-4">
        {accountType === "teacher" && (
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            1. Account Details
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="name" className="text-slate-700">
            Full name
          </Label>
          <div className="relative">
            <User
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="name"
              placeholder="Your full name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              className="h-10 bg-slate-50/70 pl-9.5 focus-visible:bg-white"
              {...register("name")}
            />
          </div>
          {errors.name && (
            <p className="text-xs font-medium text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-slate-700">
            Email address
          </Label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              className="h-10 bg-slate-50/70 pl-9.5 focus-visible:bg-white"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="text-xs font-medium text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-700">
              Password
            </Label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                className="h-10 bg-slate-50/70 pl-9.5 pr-10 focus-visible:bg-white"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-slate-700">
              Confirm password
            </Label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                className="h-10 bg-slate-50/70 pl-9.5 pr-10 focus-visible:bg-white"
                {...register("confirmPassword")}
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((value) => !value)
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs font-medium text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Live password guidance */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl bg-slate-50 px-3 py-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 ${
              hasMinLength ? "font-medium text-emerald-600" : "text-slate-500"
            }`}
          >
            {hasMinLength ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Circle className="h-3.5 w-3.5" />
            )}
            8+ characters
          </span>
          <span
            className={`inline-flex items-center gap-1.5 ${
              passwordsMatch ? "font-medium text-emerald-600" : "text-slate-500"
            }`}
          >
            {passwordsMatch ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Circle className="h-3.5 w-3.5" />
            )}
            Passwords match
          </span>
        </div>
      </div>

      {/* Extra Fields for Teacher Account Registration */}
      {accountType === "teacher" && (
        <div className="space-y-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              2. Teacher Application (For Admin Approval)
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Submitted automatically when your account is created.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="reg-expertise"
                  className="text-xs text-slate-700"
                >
                  Expertise (comma separated)
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  {parsedSkills.length}/10
                </span>
              </div>
              <Input
                id="reg-expertise"
                placeholder="React, TypeScript, Node.js"
                className="h-9 bg-white"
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
              <Label
                htmlFor="reg-experienceYears"
                className="text-xs text-slate-700"
              >
                Years of experience
              </Label>
              <Input
                id="reg-experienceYears"
                type="number"
                min="0"
                className="h-9 bg-white"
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

          {parsedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {parsedSkills.slice(0, 10).map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-200/80"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="reg-qualifications"
                className="text-xs text-slate-700"
              >
                Qualifications
              </Label>
              <span
                className={`text-[11px] ${
                  qualificationsLength >= 10
                    ? "font-medium text-emerald-600"
                    : "text-muted-foreground"
                }`}
              >
                {qualificationsLength}/10 min
              </span>
            </div>
            <Input
              id="reg-qualifications"
              placeholder="e.g. B.Sc. in Computer Science, 4+ yrs mentoring"
              className="h-9 bg-white"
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
            <div className="flex items-center justify-between">
              <Label htmlFor="reg-bio" className="text-xs text-slate-700">
                Teaching bio
              </Label>
              <span
                className={`text-[11px] ${
                  bioLength >= 30
                    ? "font-medium text-emerald-600"
                    : "text-muted-foreground"
                }`}
              >
                {bioLength}/30 min
              </span>
            </div>
            <textarea
              id="reg-bio"
              rows={3}
              placeholder="Tell us about your teaching experience and what you want to teach (at least 30 characters)..."
              aria-invalid={Boolean(errors.bio)}
              className="w-full rounded-lg border border-input bg-white px-3 py-2 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              {...register("bio")}
            />
            {errors.bio && (
              <p className="text-xs text-destructive">{errors.bio.message}</p>
            )}
          </div>
        </div>
      )}

      <Button
        type="submit"
        className="h-10 w-full bg-indigo-600 text-white hover:bg-indigo-700"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {accountType === "teacher"
              ? "Creating teacher account..."
              : "Creating account..."}
          </>
        ) : (
          <>
            {accountType === "teacher"
              ? "Create Teacher Account & Apply"
              : "Create account"}
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}
