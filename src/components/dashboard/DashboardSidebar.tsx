"use client";

import Link from "next/link";
import { Compass, ExternalLink, UserRound } from "lucide-react";

import type { UserProfile } from "@/types/profile.type";
import type {
  DashboardTopic,
  DashboardTopicId,
} from "@/components/dashboard/dashboard-topics";
import { UserAvatar } from "@/components/shared/UserAvatar";

interface DashboardSidebarProps {
  user: UserProfile;
  topics: DashboardTopic[];
  activeTopic: DashboardTopicId;
  onSelectTopic: (topicId: DashboardTopicId) => void;
}

export function DashboardSidebar({
  user,
  topics,
  activeTopic,
  onSelectTopic,
}: DashboardSidebarProps) {
  return (
    <aside className="flex flex-col justify-between rounded-2xl border border-border/80 bg-white p-4 shadow-xs">
      <div className="space-y-5">
        {/* User Identity */}
        <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-slate-50/80 p-3">
          <UserAvatar name={user.name} src={user.image} className="size-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.name}
            </p>
            <span className="mt-0.5 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium capitalize text-indigo-700">
              {user.role}
            </span>
          </div>
        </div>

        {/* All Role Topics */}
        <nav aria-label="Dashboard topics" className="space-y-1">
          <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Dashboard Topics
          </p>
          {topics.map((topic) => {
            const Icon = topic.icon;
            const isActive = topic.id === activeTopic;

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onSelectTopic(topic.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-white" : "text-muted-foreground"
                  }`}
                />
                <span className="truncate">{topic.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Standalone Links Outside Dashboard */}
      <div className="mt-6 space-y-1 border-t border-border/70 pt-4">
        <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Explore
        </p>
        <Link
          href="/courses"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <span className="inline-flex items-center gap-2.5">
            <Compass className="h-4 w-4 text-muted-foreground" />
            Browse Courses
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
        </Link>

        <Link
          href="/profile"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <UserRound className="h-4 w-4 text-muted-foreground" />
          My Profile
        </Link>
      </div>
    </aside>
  );
}
