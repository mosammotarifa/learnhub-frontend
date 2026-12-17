import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile/ProfileForm";

export const metadata: Metadata = {
  title: "My Profile",
};

export default function ProfilePage() {
  return (
    <main className="flex-1 bg-slate-50/70 py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Account Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal details and view your account information.
          </p>
        </div>

        <ProfileForm />
      </div>
    </main>
  );
}
