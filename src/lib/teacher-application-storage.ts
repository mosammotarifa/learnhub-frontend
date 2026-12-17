import type { TeacherApplicationItem } from "@/types/dashboard.type";
import { parseExpertiseList } from "@/validations/teacher-profile.validation";

const STORAGE_KEY = "learnhub_teacher_applications_v1";

export interface TeacherApplicationIdentity {
  id?: string | null;
  email?: string | null;
}

export interface StoredTeacherApplication {
  id?: string;
  status: "pending" | "approved" | "rejected" | string;
  expertise: string[];
  experienceYears: number;
  qualifications: string;
  bio: string;
  reviewNote?: string | null;
  rejectionReason?: string | null;
  submittedAt: string;
}

function getIdentityKeys(identity?: TeacherApplicationIdentity | null): string[] {
  if (!identity) return [];
  const keys: string[] = [];
  if (identity.id && identity.id.trim()) {
    keys.push(`id:${identity.id.trim()}`);
  }
  if (identity.email && identity.email.trim()) {
    keys.push(`email:${identity.email.trim().toLowerCase()}`);
  }
  return keys;
}

function readStorageMap(): Record<string, StoredTeacherApplication> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, StoredTeacherApplication>;
    }
    return {};
  } catch {
    return {};
  }
}

export function normalizeTeacherApplication(
  raw: Partial<TeacherApplicationItem> | Record<string, unknown> | null | undefined,
  fallback?: Partial<StoredTeacherApplication>,
): StoredTeacherApplication | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const rawExpertise = record.expertise ?? fallback?.expertise ?? [];
  const expertise = Array.isArray(rawExpertise)
    ? rawExpertise.map((item) => String(item).trim()).filter(Boolean)
    : typeof rawExpertise === "string"
      ? parseExpertiseList(rawExpertise)
      : [];

  const rawExperience =
    record.experienceYears ??
    record.experience ??
    fallback?.experienceYears ??
    0;
  const experienceYears = Number.isFinite(Number(rawExperience))
    ? Number(rawExperience)
    : 0;

  const rawQualifications =
    record.qualifications ?? fallback?.qualifications ?? "";
  const qualifications = Array.isArray(rawQualifications)
    ? rawQualifications.map((item) => String(item).trim()).join(", ")
    : String(rawQualifications ?? "").trim();

  const bio = String(record.bio ?? fallback?.bio ?? "").trim();
  const status = String(record.status ?? fallback?.status ?? "pending")
    .trim()
    .toLowerCase();

  const reviewNote =
    typeof record.reviewNote === "string"
      ? record.reviewNote
      : fallback?.reviewNote ?? null;
  const rejectionReason =
    typeof record.rejectionReason === "string"
      ? record.rejectionReason
      : fallback?.rejectionReason ?? null;

  const submittedAt = String(
    record.createdAt ??
      record.submittedAt ??
      fallback?.submittedAt ??
      new Date().toISOString(),
  );

  const idValue = record.id ?? record._id ?? fallback?.id;

  return {
    id: typeof idValue === "string" ? idValue : undefined,
    status: status || "pending",
    expertise,
    experienceYears,
    qualifications,
    bio,
    reviewNote,
    rejectionReason,
    submittedAt,
  };
}

export function saveStoredTeacherApplication(
  identity: TeacherApplicationIdentity | null | undefined,
  application: StoredTeacherApplication,
): void {
  if (typeof window === "undefined") return;
  const keys = getIdentityKeys(identity);
  if (keys.length === 0) return;

  try {
    const map = readStorageMap();
    for (const key of keys) {
      map[key] = application;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private browsing write failures.
  }
}

export function getStoredTeacherApplication(
  identity: TeacherApplicationIdentity | null | undefined,
): StoredTeacherApplication | null {
  if (typeof window === "undefined") return null;
  const keys = getIdentityKeys(identity);
  if (keys.length === 0) return null;

  const map = readStorageMap();
  for (const key of keys) {
    if (map[key]) {
      return map[key];
    }
  }
  return null;
}

export function extractApplicationFromOverview(
  overview: unknown,
): StoredTeacherApplication | null {
  if (!overview || typeof overview !== "object") return null;
  const source = overview as Record<string, unknown>;

  const candidate =
    source.teacherApplication ??
    source.application ??
    source.latestTeacherApplication ??
    source.pendingTeacherApplication;

  if (candidate && typeof candidate === "object") {
    return normalizeTeacherApplication(candidate as Record<string, unknown>);
  }

  if (typeof source.teacherApplicationStatus === "string") {
    return {
      status: source.teacherApplicationStatus.toLowerCase(),
      expertise: [],
      experienceYears: 0,
      qualifications: "",
      bio: "",
      submittedAt: new Date().toISOString(),
    };
  }

  return null;
}
