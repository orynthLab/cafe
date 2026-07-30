"use client";

import { motion } from "framer-motion";
import { GlassPanel } from "@/components/glass/glass-panel";
import { GlassReflection } from "@/components/motion/glass-reflection";

export function GlassReflectionDemo() {
  return (
    <motion.div
      className="relative w-64 overflow-hidden rounded-lg"
      initial="rest"
      whileHover="sweep"
    >
      <GlassPanel className="p-6">
        <p className="font-display text-lg font-semibold">Hover me</p>
      </GlassPanel>
      <GlassReflection />
    </motion.div>
  );
}
