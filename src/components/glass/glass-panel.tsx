import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const glassSurface =
  "border-highlight/20 bg-background/40 backdrop-blur-md";

export function GlassPanel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-xl border", glassSurface, className)}
      {...props}
    />
  );
}
