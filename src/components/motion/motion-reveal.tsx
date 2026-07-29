"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

export type MotionRevealVariant =
  "fade" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "scale";

const VARIANT_OFFSETS: Record<
  MotionRevealVariant,
  { x?: number; y?: number; scale?: number }
> = {
  fade: {},
  "slide-up": { y: 24 },
  "slide-down": { y: -24 },
  "slide-left": { x: 24 },
  "slide-right": { x: -24 },
  scale: { scale: 0.9 },
};

export interface MotionRevealProps {
  children: ReactNode;
  variant?: MotionRevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
}

export function MotionReveal({
  children,
  variant = "fade",
  delay = 0,
  duration = 0.5,
  className,
}: MotionRevealProps) {
  const offset = VARIANT_OFFSETS[variant];

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
