"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GlassReflectionProps {
  className?: string;
}

export function GlassReflection({ className }: GlassReflectionProps) {
  return (
    <motion.div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        className,
      )}
      initial="rest"
      whileHover="sweep"
    >
      <motion.div
        className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        variants={{
          rest: { x: "0%" },
          sweep: { x: "300%" },
        }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
