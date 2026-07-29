"use client";

import type { ReactNode, KeyboardEvent, MouseEvent } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChipProps {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}

export function Chip({
  children,
  selected = false,
  onClick,
  onRemove,
  className,
}: ChipProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    if (!onClick) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  }

  function handleRemoveClick(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    onRemove?.();
  }

  return (
    <span
      className={cn(
        "border-border inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs",
        selected && "bg-primary text-primary-foreground border-transparent",
        onClick && "cursor-pointer",
        className,
      )}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? selected : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label="Remove"
          className="hover:opacity-70"
          onClick={handleRemoveClick}
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}
