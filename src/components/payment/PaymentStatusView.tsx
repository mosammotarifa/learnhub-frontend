"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { dashboardService } from "@/services/dashboard.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function PaymentStatusView({
  status,
}: {
  status: "success" | "cancel";
}) {
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(status === "success");
  const [enrollmentCount, setEnrollmentCount] = useState<number | null>(null);

  useEffect(() => {
    if (status !== "success" || !user) {
      return;
    }

    let active = true;
    Promise.all([
      dashboardService.getMyEnrollments().catch(() => null),
      dashboardService.getMyPayments().catch(() => null),
    ])
      .then(([enrollRes]) => {
        if (active && enrollRes) {
          setEnrollmentCount(enrollRes.items.length);
        }
      })
      .finally(() => {
        if (active) setSyncing(false);
      });

    return () => {
      active = false;
    };
  }, [status, user]);

  const isSuccess = status === "success";

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50/70 px-4 py-16">
      <Card className="w-full max-w-lg border border-border/80 bg-white text-center shadow-sm">
        <CardContent className="space-y-5 p-8">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isSuccess
                ? "bg-emerald-50 text-emerald-600"
                : "bg-amber-50 text-amber-600"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-8 w-8" />
            ) : (
              <XCircle className="h-8 w-8" />
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isSuccess ? "Payment Completed!" : "Checkout Cancelled"}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {isSuccess
                ? "Thank you for your purchase. Your enrollment is being confirmed by the server."
                : "Your payment was cancelled and no charge was made. You can return to the course catalog anytime."}
            </p>
          </div>

          {isSuccess && syncing && user && (
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Refreshing your enrollments...
            </div>
          )}

          {isSuccess && !syncing && enrollmentCount !== null && (
            <p className="text-xs font-medium text-emerald-700">
              You currently have {enrollmentCount} active{" "}
              {enrollmentCount === 1 ? "enrollment" : "enrollments"}.
            </p>
          )}

          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            {isSuccess ? (
              <>
                <Button
                  nativeButton={false}
                  render={<Link href="/dashboard?tab=enrollments" />}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Go to My Enrollments
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/dashboard?tab=payments" />}
                >
                  View Payment History
                </Button>
              </>
            ) : (
              <>
                <Button
                  nativeButton={false}
                  render={<Link href="/courses" />}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Browse Courses
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                >
                  Go to Dashboard
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
