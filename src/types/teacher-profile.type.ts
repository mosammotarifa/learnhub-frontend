export type TeacherProfileStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected";

export interface TeacherSocialLinks {
  website: string | null;
  linkedin: string | null;
  github: string | null;
  youtube: string | null;
}

export interface TeacherProfile {
  _id?: string;
  id?: string;
  userId: string;

  headline: string;
  bio: string;
  expertise: string[];
  experienceYears: number;
  qualifications: string;
  socialLinks: TeacherSocialLinks;

  status: TeacherProfileStatus;
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;

  createdAt: string;
  updatedAt: string;

  user?: {
    id?: string;
    _id?: string;
    name?: string;
    email?: string;
    image?: string | null;
  } | null;
}

export interface CreateTeacherProfileBody {
  headline: string;
  bio: string;
  expertise: string[];
  experienceYears: number;
  qualifications: string;
  socialLinks?: Partial<TeacherSocialLinks>;
}

export type UpdateTeacherProfileBody = Partial<CreateTeacherProfileBody>;

export type ReviewTeacherProfileBody =
  | { status: "approved" }
  | { status: "rejected"; rejectionReason: string };
