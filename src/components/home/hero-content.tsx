"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { GlassReflection } from "@/components/motion/glass-reflection";
import { HERO_CONFIG } from "@/experience/config/hero.config";

export interface HeroContentProps {
  containerRef: RefObject<HTMLDivElement | null>;
  scrollIndicatorRef: RefObject<HTMLDivElement | null>;
}

export function HeroContent({
  containerRef,
  scrollIndicatorRef,
}: HeroContentProps) {
  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <h1 className="font-display text-foreground max-w-3xl text-4xl font-bold text-balance md:text-6xl">
        {HERO_CONFIG.title}
      </h1>
      <p className="text-muted-foreground max-w-xl text-base md:text-lg">
        {HERO_CONFIG.subtitle}
      </p>
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-4">
        {HERO_CONFIG.ctas.map((cta) =>
          cta.variant === "glass" ? (
            <MagneticButton key={cta.href}>
              <motion.div
                className="relative overflow-hidden rounded-md"
                initial="rest"
                whileHover="sweep"
              >
                <Button asChild variant="glass" size="lg">
                  <Link href={cta.href}>{cta.label}</Link>
                </Button>
                <GlassReflection />
              </motion.div>
            </MagneticButton>
          ) : (
            <MagneticButton key={cta.href}>
              <Button asChild size="lg">
                <Link href={cta.href}>{cta.label}</Link>
              </Button>
            </MagneticButton>
          ),
        )}
      </div>
      <div
        ref={scrollIndicatorRef}
        className="text-muted-foreground pointer-events-none absolute bottom-10 flex flex-col items-center gap-1"
      >
        <span className="font-mono text-xs tracking-widest uppercase">
          Scroll
        </span>
        <ChevronDown className="size-4 animate-bounce" />
      </div>
    </div>
  );
}
