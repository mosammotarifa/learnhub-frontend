"use client";

import { Avatar } from "@base-ui/react/avatar";
import { cn } from "cn";

interface UserAvatarProps {
  name?: string | null;
  src?: string | null;
  className?: string;
  fallbackClassName?: string;
}

function getInitials(name?: string | null) {
  if (!name) return "U";

  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserAvatar({
  name,
  src,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const imageSrc = src?.trim() ? src.trim() : undefined;

  return (
    <Avatar.Root
      className={cn(
        "relative inline-flex size-9 shrink-0 select-none items-center justify-center overflow-hidden rounded-full border border-border/80 bg-indigo-50 text-xs font-semibold text-indigo-700",
        className,
      )}
    >
      {imageSrc && (
        <Avatar.Image
          src={imageSrc}
          alt={name ? `${name} avatar` : "User avatar"}
          className="h-full w-full object-cover"
        />
      )}
      <Avatar.Fallback
        className={cn(
          "flex h-full w-full items-center justify-center bg-indigo-50 text-indigo-700",
          fallbackClassName,
        )}
      >
        {getInitials(name)}
      </Avatar.Fallback>
    </Avatar.Root>
  );
}
