"use client";

import type { LucideIcon } from "lucide-react";
import { Bell, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotificationProps {
  icon?: LucideIcon;
  title: string;
  message: string;
  timestamp: string;
  onDismiss?: () => void;
  className?: string;
}

export function Notification({
  icon: Icon = Bell,
  title,
  message,
  timestamp,
  onDismiss,
  className,
}: NotificationProps) {
  return (
    <div
      className={cn(
        "border-border bg-card flex gap-3 rounded-lg border p-4",
        className,
      )}
    >
      <div className="bg-secondary flex size-9 shrink-0 items-center justify-center rounded-full">
        <Icon className="text-secondary-foreground size-4" />
      </div>
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold">{title}</p>
          <span className="text-muted-foreground font-mono text-xs">
            {timestamp}
          </span>
        </div>
        <p className="text-muted-foreground text-sm">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss notification"
          className="text-muted-foreground hover:text-foreground self-start"
          onClick={onDismiss}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
