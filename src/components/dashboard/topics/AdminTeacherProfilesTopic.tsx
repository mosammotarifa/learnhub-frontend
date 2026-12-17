"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { teacherProfileService } from "@/services/teacher-profile.service";
import type { TeacherProfile } from "@/types/teacher-profile.type";

import {
  DashboardListToolbar,
  DashboardPagination,
  paginateItems,
} from "@/components/dashboard/topics/DashboardTableControls";
import {
  TopicEmptyState,
  TopicErrorState,
  TopicLoadingSkeleton,
} from "@/components/dashboard/topics/TopicState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STATUS_STYLES: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
  rejected: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
  draft: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
};

export function AdminTeacherProfilesTopic() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const fetcher = useCallback(async () => {
    const all = await teacherProfileService
      .getAdminAllProfiles()
      .catch(() => null);
    if (all) return all.items;
    return (await teacherProfileService.getAdminPendingProfiles()).items;
  }, []);

  const {
    data: profiles,
    loading,
    error,
    reload,
  } = useAsyncData<TeacherProfile[]>(
    fetcher,
    [],
    "Failed to load teacher profiles.",
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      const name = String(p.user?.name ?? "").toLowerCase();
      const headline = String(p.headline ?? "").toLowerCase();
      const expertise = (p.expertise ?? []).join(" ").toLowerCase();
      const matchesQuery =
        !q || name.includes(q) || headline.includes(q) || expertise.includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        String(p.status ?? "").toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [profiles, search, statusFilter]);

  const { page: safePage, totalPages, pagedItems } = paginateItems(
    filtered,
    page,
    6,
  );

  const handleApprove = async (profileId: string) => {
    setSubmittingId(profileId);
    try {
      await teacherProfileService.reviewProfile(profileId, {
        status: "approved",
      });
      toast.success("Teacher profile approved");
      reload();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed");
    } finally {
      setSubmittingId(null);
    }
  };

  const handleReject = async (profileId: string) => {
    const reason = rejectionReason.trim();
    if (!reason) {
      toast.error("Please provide a rejection reason.");
      return;
    }

    setSubmittingId(profileId);
    try {
      await teacherProfileService.reviewProfile(profileId, {
        status: "rejected",
        rejectionReason: reason,
      });
      toast.success("Teacher profile rejected");
      setRejectingId(null);
      setRejectionReason("");
      reload();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed");
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) return <TopicLoadingSkeleton />;
  if (error) return <TopicErrorState message={error} onRetry={reload} />;
  if (profiles.length === 0) {
    return (
      <TopicEmptyState
        title="No teacher profiles submitted yet"
        description="Teacher profiles created and submitted by instructors will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <DashboardListToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by instructor, headline, or expertise..."
        filterValue={statusFilter}
        onFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
        filterOptions={[
          { label: "All Statuses", value: "all" },
          { label: "Pending", value: "pending" },
          { label: "Approved", value: "approved" },
          { label: "Rejected", value: "rejected" },
          { label: "Draft", value: "draft" },
        ]}
        totalCount={filtered.length}
      />

      {pagedItems.length === 0 ? (
        <TopicEmptyState
          title="No matching teacher profiles"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="space-y-3">
          {pagedItems.map((profile, index) => {
            const profileId = getEntityId(profile);
            const statusKey = String(profile.status ?? "draft").toLowerCase();
            const badgeStyle =
              STATUS_STYLES[statusKey] ?? STATUS_STYLES.draft;
            const isRejecting = rejectingId === profileId;

            return (
              <Card
                key={getItemKey(profile, index, "admin-tp")}
                className="border bg-white shadow-xs"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {profile.user?.name ?? profile.headline}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
                        >
                          {statusKey}
                        </span>
                      </div>

                      {profile.user?.name && (
                        <p className="text-xs font-medium text-indigo-700">
                          {profile.headline}
                        </p>
                      )}

                      <p className="text-xs text-slate-600">
                        {profile.experienceYears} yrs experience •{" "}
                        {profile.qualifications}
                      </p>

                      {profile.bio && (
                        <p className="text-xs leading-5 text-muted-foreground">
                          {profile.bio}
                        </p>
                      )}

                      {profile.expertise && profile.expertise.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {profile.expertise.map((skill, sIdx) => (
                            <span
                              key={`${skill}-${sIdx}`}
                              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                      {profile.rejectionReason && (
                        <p className="text-xs font-medium text-rose-600">
                          Rejection reason: {profile.rejectionReason}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {profile.userId && (
                        <Button
                          size="sm"
                          variant="outline"
                          nativeButton={false}
                          render={
                            <Link href={`/teachers/${profile.userId}`} />
                          }
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View Profile
                        </Button>
                      )}

                      {statusKey === "pending" && profileId && (
                        <>
                          <Button
                            size="sm"
                            disabled={submittingId === profileId}
                            onClick={() => handleApprove(profileId)}
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            {submittingId === profileId ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive"
                            onClick={() => {
                              setRejectingId(
                                isRejecting ? null : profileId,
                              );
                              setRejectionReason("");
                            }}
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {isRejecting && profileId && (
                    <div className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3 sm:flex-row sm:items-center">
                      <Input
                        placeholder="Enter rejection reason (required)..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="bg-white text-sm"
                      />
                      <div className="flex shrink-0 gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setRejectingId(null);
                            setRejectionReason("");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          disabled={submittingId === profileId}
                          onClick={() => handleReject(profileId)}
                          className="bg-rose-600 text-white hover:bg-rose-700"
                        >
                          Confirm Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <DashboardPagination
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
