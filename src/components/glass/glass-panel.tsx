import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function GlassPanel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-xl border border-accent/20 bg-background/40 backdrop-blur-md",
        className,
      )}
      {...props}
    />
  );
}
