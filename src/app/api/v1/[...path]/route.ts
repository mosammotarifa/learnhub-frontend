import {
  proxyBackendRequest,
  resolveBackendApiBase,
} from "@/lib/backend-proxy";

export const dynamic = "force-dynamic";

async function handle(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  return proxyBackendRequest(
    request,
    resolveBackendApiBase(),
    path ?? [],
    "BACKEND_API_URL / NEXT_PUBLIC_API_URL",
  );
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
export const HEAD = handle;
