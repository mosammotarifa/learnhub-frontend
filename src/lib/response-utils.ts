import type { PaginationMeta } from "@/types/api.type";

export interface NormalizedList<T> {
  items: T[];
  pagination: PaginationMeta;
}

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 9,
  total: 0,
  totalPages: 1,
};

/**
 * Normalizes varied backend list envelopes (`data: T[]`, `data: { items, pagination }`,
 * `data: { courses, meta }`, etc.) into a uniform `{ items, pagination }` shape.
 */
export function normalizeListResponse<T>(
  raw: unknown,
  fallbackLimit = 9,
): NormalizedList<T> {
  if (!raw || typeof raw !== "object") {
    return {
      items: [],
      pagination: { ...DEFAULT_PAGINATION, limit: fallbackLimit },
    };
  }

  const record = raw as Record<string, unknown>;
  const payload =
    record.data !== undefined && record.data !== null ? record.data : raw;

  if (Array.isArray(payload)) {
    const total = payload.length;
    return {
      items: payload as T[],
      pagination: {
        page: 1,
        limit: fallbackLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / fallbackLimit)),
      },
    };
  }

  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const candidateKeys = [
      "items",
      "courses",
      "categories",
      "profiles",
      "users",
      "orders",
      "payments",
      "enrollments",
      "wishlist",
      "applications",
      "reviews",
      "sections",
      "results",
      "docs",
      "list",
      "records",
      "data",
    ];

    let items: T[] = [];
    for (const key of candidateKeys) {
      if (Array.isArray(obj[key])) {
        items = obj[key] as T[];
        break;
      }
    }
    if (items.length === 0) {
      const firstArray = Object.values(obj).find(Array.isArray);
      if (firstArray) {
        items = firstArray as T[];
      }
    }
    if (items.length === 0) {
      for (const key of candidateKeys) {
        if (key !== "data" && Array.isArray(record[key])) {
          items = record[key] as T[];
          break;
        }
      }
    }

    const rawMeta =
      (obj.pagination as Partial<PaginationMeta> | undefined) ??
      (obj.meta as Partial<PaginationMeta> | undefined) ??
      (record.meta as Partial<PaginationMeta> | undefined);

    const total = rawMeta?.total ?? items.length;
    const limit = rawMeta?.limit ?? fallbackLimit;
    const page = rawMeta?.page ?? 1;
    const totalPages = Math.max(
      1,
      rawMeta?.totalPages ?? Math.ceil(total / Math.max(1, limit)),
    );

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  return {
    items: [],
    pagination: { ...DEFAULT_PAGINATION, limit: fallbackLimit },
  };
}

/** Extracts the inner `data` payload from `ApiResponse<T>` or returns raw as `T`. */
export function unwrapData<T>(raw: unknown): T {
  if (raw && typeof raw === "object" && "data" in raw) {
    return (raw as { data: T }).data;
  }
  return raw as T;
}

/** Resolves an entity ID across common backend conventions (`id`, `_id`, `userId`). */
export function getEntityId(item: unknown): string {
  if (!item || typeof item !== "object") return "";
  const record = item as Record<string, unknown>;
  const candidate = record.id ?? record._id ?? record.userId;
  if (candidate && typeof candidate === "object" && "$oid" in candidate) {
    return String((candidate as { $oid: unknown }).$oid);
  }
  return typeof candidate === "string" || typeof candidate === "number"
    ? String(candidate)
    : "";
}

/** Guarantees a stable, unique React key for mapped list items. */
export function getItemKey(item: unknown, index: number, prefix = "item"): string {
  const id = getEntityId(item);
  if (id) return id;
  if (item && typeof item === "object") {
    const record = item as Record<string, unknown>;
    const fallback = record.email ?? record.slug ?? record.transactionId;
    if (typeof fallback === "string" && fallback) {
      return `${fallback}-${index}`;
    }
  }
  return `${prefix}-${index}`;
}
