"use client";

import { useCallback, useState } from "react";
import { Loader2, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useAsyncData } from "@/hooks/use-async-data";
import { useAuth } from "@/hooks/use-auth";
import { getEntityId, getItemKey } from "@/lib/response-utils";
import { courseService } from "@/services/course.service";
import type { CourseReview } from "@/types/course.type";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CourseReviewsSection({ courseId }: { courseId: string }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetcher = useCallback(
    () => courseService.getCourseReviews(courseId),
    [courseId],
  );
  const {
    data: reviews,
    loading,
    reload,
  } = useAsyncData<CourseReview[]>(fetcher, [], "Unable to load reviews.");

  const isStudent = user?.role === "student";

  const myReview = reviews.find((r) => {
    const authorId =
      r.student?.id ?? r.user?.id ?? r.studentId ?? r.userId ?? "";
    return Boolean(user?.id && authorId === user.id);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Please write a short review comment.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await courseService.updateReview(editingId, {
          rating,
          comment: comment.trim(),
        });
        toast.success("Review updated");
      } else {
        await courseService.createReview(courseId, {
          rating,
          comment: comment.trim(),
        });
        toast.success("Review submitted");
      }
      setEditingId(null);
      setComment("");
      setRating(5);
      reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save review",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!reviewId) return;
    try {
      await courseService.deleteReview(reviewId);
      toast.success("Review deleted");
      if (editingId === reviewId) {
        setEditingId(null);
        setComment("");
      }
      reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete review",
      );
    }
  };

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
          reviews.length
        ).toFixed(1)
      : null;

  return (
    <Card className="border bg-white shadow-xs lg:col-span-5">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Student Reviews</CardTitle>
        {avgRating && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            {avgRating} ({reviews.length})
          </span>
        )}
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Student Review Form */}
        {isStudent && (!myReview || editingId) && (
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-xl border border-border/70 bg-slate-50/70 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-800">
                {editingId ? "Edit your review" : "Leave a review"}
              </p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-0.5"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= rating
                          ? "fill-amber-500 text-amber-500"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this course..."
              className="w-full rounded-lg border border-input bg-white px-3 py-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />

            <div className="flex items-center justify-end gap-2">
              {editingId && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingId(null);
                    setComment("");
                    setRating(5);
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editingId ? "Update Review" : "Post Review"}
              </Button>
            </div>
          </form>
        )}

        {/* Reviews List */}
        {loading ? (
          <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
        ) : reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No reviews yet for this course.
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((review, index) => {
              const reviewId = getEntityId(review);
              const authorId =
                review.student?.id ??
                review.user?.id ??
                review.studentId ??
                review.userId ??
                "";
              const isOwn = Boolean(user?.id && authorId === user.id);

              return (
                <div
                  key={getItemKey(review, index, "review")}
                  className="space-y-1.5 rounded-xl border border-border/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-900">
                      {review.student?.name ?? review.user?.name ?? "Student"}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {review.rating}
                      </span>
                      {isOwn && reviewId && (
                        <>
                          <button
                            type="button"
                            aria-label="Edit review"
                            onClick={() => {
                              setEditingId(reviewId);
                              setRating(Number(review.rating) || 5);
                              setComment(review.comment ?? "");
                            }}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete review"
                            onClick={() => handleDelete(reviewId)}
                            className="rounded p-1 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-xs leading-5 text-muted-foreground">
                      {review.comment}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
