
import { createAuthClient } from "better-auth/react";

function resolveAuthBaseUrl(): string | undefined {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  const raw = process.env.NEXT_PUBLIC_AUTH_URL?.trim();
  if (!raw) return undefined;
  return raw.replace(/\/+$/, "").replace(/\/api\/auth$/, "");
}

export const authClient = createAuthClient({
  baseURL: resolveAuthBaseUrl(),
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
    cache: "no-store",
  },
});
