"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * A decorative sheen overlay for glass surfaces. Must be placed inside a
 * `relative`-positioned ancestor `motion` component that declares the hover
 * trigger, e.g.:
 *
 * ```tsx
 * <motion.div className="relative" initial="rest" whileHover="sweep">
 *   <GlassReflection />
 * </motion.div>
 * ```
 *
 * GlassReflection itself only defines the `variants` Framer Motion uses when
 * the ancestor's active variant label changes — it does not declare its own
 * hover trigger, since `pointer-events-none` (required so the overlay never
 * eats clicks on the glass surface beneath it) would make a trigger on this
 * element itself unreachable.
 */
export interface GlassReflectionProps {
  className?: string;
}

export function GlassReflection({ className }: GlassReflectionProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        className,
      )}
    >
      <motion.div
        className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        variants={{
          rest: { x: "0%" },
          sweep: { x: "300%" },
        }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
    </div>
  );
}
