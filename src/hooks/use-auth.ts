"use client";

import { authClient } from "@/lib/auth-client";
import type { UserProfile } from "@/types/profile.type";

export function useAuth() {
  const session = authClient.useSession();
  const user = (session.data?.user as UserProfile | undefined) ?? null;

  return {
    session: session.data,
    user,
    isPending: session.isPending,
    error: session.error,
    refetch: session.refetch,
  };
}
