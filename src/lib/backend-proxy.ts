function trimTrailingSlashes(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function resolveBackendAuthBase(): string | null {
  const raw = process.env.BACKEND_AUTH_URL ?? process.env.NEXT_PUBLIC_AUTH_URL;
  if (raw && raw.trim()) {
    return trimTrailingSlashes(raw).replace(/\/api\/auth$/, "");
  }

  const apiRaw = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (apiRaw && apiRaw.trim()) {
    return trimTrailingSlashes(apiRaw).replace(/\/api\/v1$/, "");
  }

  return null;
}

export function resolveBackendApiBase(): string | null {
  const raw = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (raw && raw.trim()) {
    return trimTrailingSlashes(raw);
  }

  const authBase = resolveBackendAuthBase();
  if (authBase) {
    return `${authBase}/api/v1`;
  }

  return null;
}

function rewriteSetCookie(
  cookieHeader: string,
  isHttps: boolean,
  isLocalhost: boolean,
): string {
  // Bind upstream cookies to the frontend origin so browsers treat sessions as first-party.
  let rewritten = cookieHeader.replace(/;\s*domain=[^;]*/gi, "");

  if (!isHttps && !isLocalhost) {
    const hasSecurePrefix = /^__(?:Secure|Host)-/i.test(rewritten.trim());
    if (!hasSecurePrefix) {
      rewritten = rewritten.replace(/;\s*secure\b/gi, "");
    }
    rewritten = rewritten.replace(
      /;\s*samesite\s*=\s*none/gi,
      "; SameSite=Lax",
    );
  }

  return rewritten;
}

export async function proxyBackendRequest(
  request: Request,
  targetBaseUrl: string | null,
  pathSegments: string[],
  envHint: string,
): Promise<Response> {
  if (!targetBaseUrl) {
    return Response.json(
      {
        success: false,
        message: `${envHint} is not configured on the server.`,
      },
      { status: 500 },
    );
  }

  const incomingUrl = new URL(request.url);
  const joinedPath = pathSegments.map(encodeURIComponent).join("/");
  let targetUrl: URL;
  try {
    targetUrl = new URL(
      joinedPath ? `${targetBaseUrl}/${joinedPath}` : targetBaseUrl,
    );
  } catch {
    return Response.json(
      {
        success: false,
        message: `${envHint} must be a valid absolute http(s) URL.`,
      },
      { status: 500 },
    );
  }
  targetUrl.search = incomingUrl.search;

  if (targetUrl.origin === incomingUrl.origin) {
    return Response.json(
      {
        success: false,
        message: `${envHint} points to the frontend origin itself and cannot proxy to itself.`,
      },
      { status: 500 },
    );
  }

  const forwardHeaders = new Headers(request.headers);
  forwardHeaders.delete("host");
  forwardHeaders.delete("connection");
  forwardHeaders.delete("content-length");
  forwardHeaders.delete("transfer-encoding");
  forwardHeaders.delete("accept-encoding");

  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  try {
    const upstream = await fetch(targetUrl.toString(), {
      method,
      headers: forwardHeaders,
      body: body && body.byteLength > 0 ? body : undefined,
      redirect: "manual",
      cache: "no-store",
    });

    const responseHeaders = new Headers(upstream.headers);
    responseHeaders.delete("content-encoding");
    responseHeaders.delete("content-length");
    responseHeaders.delete("transfer-encoding");
    responseHeaders.delete("connection");
    responseHeaders.delete("set-cookie");
    responseHeaders.set("cache-control", "no-store");

    const forwardedProto = request.headers.get("x-forwarded-proto");
    const isHttps =
      incomingUrl.protocol === "https:" ||
      (forwardedProto
        ? forwardedProto.split(",")[0].trim().toLowerCase() === "https"
        : false);

    const setCookies =
      typeof upstream.headers.getSetCookie === "function"
        ? upstream.headers.getSetCookie()
        : (() => {
            const single = upstream.headers.get("set-cookie");
            return single ? [single] : [];
          })();

    const isLocalhost =
      incomingUrl.hostname === "localhost" ||
      incomingUrl.hostname === "127.0.0.1";

    for (const cookie of setCookies) {
      responseHeaders.append(
        "set-cookie",
        rewriteSetCookie(cookie, isHttps, isLocalhost),
      );
    }

    const noBodyStatus =
      upstream.status === 204 ||
      upstream.status === 205 ||
      upstream.status === 304;

    return new Response(
      noBodyStatus ? null : await upstream.arrayBuffer(),
      {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: responseHeaders,
      },
    );
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Upstream unreachable";
    return Response.json(
      {
        success: false,
        message: `Unable to reach backend server (${detail}).`,
      },
      { status: 502 },
    );
  }
}
