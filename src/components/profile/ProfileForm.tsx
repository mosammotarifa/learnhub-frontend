"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mail,
  Phone,
  RotateCcw,
  Save,
  Shield,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api-client";
import { profileService } from "@/services/profile.service";
import type { UpdateProfileInput } from "@/types/profile.type";
import {
  profileFormSchema,
  type ProfileFormValues,
} from "@/validations/profile.validation";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm() {
  const router = useRouter();
  const { user, isPending, refetch } = useAuth();

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      image: "",
    },
  });

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  useEffect(() => {
    if (user) {
      reset({
        name: user.name ?? "",
        phone: user.phone ?? "",
        image: user.image ?? "",
      });
    }
  }, [user, reset]);

  const previewName = useWatch({ control, name: "name" }) ?? user?.name ?? "";
  const previewImage = useWatch({ control, name: "image" }) ?? user?.image ?? "";

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user) return;
    setServerError(null);

    try {
      const trimmedName = values.name.trim();
      const trimmedPhone = values.phone.trim();
      const trimmedImage = values.image.trim();

      const payload: UpdateProfileInput = {};

      if (trimmedName !== (user.name ?? "")) {
        payload.name = trimmedName;
      }

      if (trimmedPhone !== (user.phone ?? "")) {
        payload.phone = trimmedPhone ? trimmedPhone : null;
      }

      if (trimmedImage !== (user.image ?? "")) {
        payload.image = trimmedImage ? trimmedImage : null;
      }

      if (Object.keys(payload).length === 0) {
        toast.info("No changes to save");
        return;
      }

      const response = await profileService.updateProfile(payload);

      toast.success(response.message || "Profile updated successfully");
      await refetch();
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        const detailMessages: string[] = [];

        if (error.errors?.length) {
          for (const item of error.errors) {
            if (item.message) {
              detailMessages.push(item.message);
            }
            const field = item.path?.[item.path.length - 1];
            if (field === "name" || field === "phone" || field === "image") {
              setError(field, { message: item.message });
            }
          }
        }

        const combinedMessage =
          detailMessages.length > 0
            ? `${error.message}: ${detailMessages.join(", ")}`
            : error.message || "Failed to update profile";

        const isPhoneUnsupported = combinedMessage
          .toLowerCase()
          .includes('"phone"');

        if (isPhoneUnsupported) {
          const hint =
            "The backend PATCH /api/v1/users/me endpoint does not accept 'phone' yet. Add 'phone' to your backend updateProfile validation schema and controller to save phone numbers.";
          setError("phone", {
            message: "Backend updateProfile schema does not allow phone yet.",
          });
          setServerError(hint);
          toast.error(hint);
          return;
        }

        setServerError(combinedMessage);
        toast.error(combinedMessage);
        return;
      }

      const fallbackMessage = "Unable to update profile. Please try again.";
      setServerError(fallbackMessage);
      toast.error(fallbackMessage);
    }
  };

  if (isPending) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-2xl border bg-white p-6" />
        <div className="h-96 animate-pulse rounded-2xl border bg-white p-6" />
      </div>
    );
  }

  if (!user) {
    return (
      <Card className="mx-auto max-w-md border bg-white text-center shadow-sm">
        <CardHeader>
          <CardTitle>Sign in required</CardTitle>
          <CardDescription>
            Please sign in to view and manage your profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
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

  return (
    <div className="space-y-6">
      {/* Profile Summary Header */}
      <Card className="overflow-hidden border border-border/80 bg-white pt-0 shadow-sm">
        <div className="h-24 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900" />
        <CardContent className="-mt-10 pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <UserAvatar
                name={previewName}
                src={previewImage}
                className="size-20 border-4 border-white text-xl shadow-md"
              />
              <div className="space-y-1 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    {previewName || user.name}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-indigo-700 ring-1 ring-indigo-200/80">
                    {user.role || "student"}
                  </span>
                  {user.status && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        user.status === "active"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {user.status}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard" />}
            >
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Edit Profile Form */}
      <Card className="border border-border/80 bg-white shadow-sm">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-lg font-semibold text-slate-900">
            Personal Information
          </CardTitle>
          <CardDescription>
            Update your name, phone number, and profile image. Email and role
            are read-only.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            {serverError && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {serverError}
              </div>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Editable: Name */}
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

              {/* Editable: Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-slate-700">
                  Phone number
                </Label>
                <div className="relative">
                  <Phone
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+880 1712-345678"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    className="h-10 bg-slate-50/70 pl-9.5 focus-visible:bg-white"
                    {...register("phone")}
                  />
                </div>
                {errors.phone ? (
                  <p className="text-xs font-medium text-destructive">
                    {errors.phone.message}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Leave empty to clear, or enter your contact number.
                  </p>
                )}
              </div>

              {/* Editable: Image URL */}
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="image" className="text-slate-700">
                  Profile image URL
                </Label>
                <div className="relative">
                  <ImageIcon
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="image"
                    type="url"
                    placeholder="https://example.com/your-photo.jpg"
                    aria-invalid={Boolean(errors.image)}
                    className="h-10 bg-slate-50/70 pl-9.5 focus-visible:bg-white"
                    {...register("image")}
                  />
                </div>
                {errors.image ? (
                  <p className="text-xs font-medium text-destructive">
                    {errors.image.message}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Paste a direct image link, or leave empty for initials.
                  </p>
                )}
              </div>

              {/* Read-only: Email */}
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="flex items-center justify-between text-slate-700"
                >
                  <span>Email address</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    Read-only
                  </span>
                </Label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="email"
                    type="email"
                    value={user.email ?? ""}
                    disabled
                    readOnly
                    className="h-10 cursor-not-allowed bg-slate-100 pl-9.5 text-slate-600"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Email address cannot be changed.
                </p>
              </div>

              {/* Read-only: Role */}
              <div className="space-y-2">
                <Label
                  htmlFor="role"
                  className="flex items-center justify-between text-slate-700"
                >
                  <span>Account role</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    Read-only
                  </span>
                </Label>
                <div className="relative">
                  <Shield
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="role"
                    value={user.role ?? "student"}
                    disabled
                    readOnly
                    className="h-10 cursor-not-allowed bg-slate-100 pl-9.5 capitalize text-slate-600"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Account role cannot be changed here.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-border/60 pt-5 sm:flex-row sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={!isDirty || isSubmitting}
                onClick={() => {
                  setServerError(null);
                  reset({
                    name: user.name ?? "",
                    phone: user.phone ?? "",
                    image: user.image ?? "",
                  });
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting || !isDirty}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving changes...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
