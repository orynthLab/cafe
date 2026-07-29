import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const SPINNER_SIZES = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
} as const;

export type SpinnerSize = keyof typeof SPINNER_SIZES;

export interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

export function Spinner({ size = "md", className }: SpinnerProps) {
  return (
    <Loader2
      className={cn(
        "animate-spin text-current",
        SPINNER_SIZES[size],
        className,
      )}
      aria-hidden
    />
  );
}
