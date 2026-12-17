import {
  proxyBackendRequest,
  resolveBackendAuthBase,
} from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

async function handle(
  request: Request,
  context: { params: Promise<{ all: string[] }> },
) {
  const { all } = await context.params;
  const authBase = resolveBackendAuthBase();
  return proxyBackendRequest(
    request,
    authBase ? `${authBase}/api/auth` : null,
    all ?? [],
    "BACKEND_AUTH_URL / NEXT_PUBLIC_AUTH_URL",
  );
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
export const HEAD = handle;
