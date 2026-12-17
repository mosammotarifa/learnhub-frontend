
import type { ApiErrorResponse } from "@/types/api.type";

const DIRECT_API_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return "/api/v1";
  }
  if (!DIRECT_API_URL) {
    throw new ApiError(
      "NEXT_PUBLIC_API_URL is not configured. Add it in your deployment environment variables and redeploy.",
      500,
    );
  }
  return DIRECT_API_URL;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly errors?: ApiErrorResponse["errors"];

  constructor(
    message: string,
    status: number,
    errors?: ApiErrorResponse["errors"],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const { body, headers, ...requestOptions } = options;

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...requestOptions,
    cache: requestOptions.cache ?? "no-store",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const result: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = result as Partial<ApiErrorResponse> | null;

    throw new ApiError(
      error?.message ?? "Something went wrong",
      response.status,
      error?.errors,
    );
  }

  return result as T;
}
