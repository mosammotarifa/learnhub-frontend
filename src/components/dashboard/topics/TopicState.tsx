"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function TopicLoadingSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="h-24 animate-pulse rounded-2xl border bg-white"
        />
      ))}
    </div>
  );
}

export function TopicErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card className="border bg-white py-10 text-center shadow-xs">
      <CardContent className="space-y-3">
        <p className="text-sm font-medium text-destructive">{message}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </CardContent>
    </Card>
  );
}

export function TopicEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="border bg-white py-12 text-center shadow-xs">
      <CardContent className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
        {action && <div className="pt-1">{action}</div>}
      </CardContent>
    </Card>
  );
}
