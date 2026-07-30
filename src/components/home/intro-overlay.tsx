"use client";

import { forwardRef, type RefObject } from "react";
import { siteConfig } from "@/config/site";

export interface IntroOverlayProps {
  wordmarkRef: RefObject<HTMLSpanElement | null>;
  onSkip: () => void;
}

export const IntroOverlay = forwardRef<HTMLDivElement, IntroOverlayProps>(
  function IntroOverlay({ wordmarkRef, onSkip }, ref) {
    return (
      <div
        ref={ref}
        className="bg-background fixed inset-0 z-50 flex flex-col items-center justify-center gap-6"
      >
        <div aria-hidden className="relative flex items-center justify-center">
          <div className="ember-glow bg-primary/40 absolute size-32 rounded-full blur-3xl" />
          <div className="absolute -top-8 flex gap-2">
            <span className="steam-particle" />
            <span className="steam-particle steam-particle-2" />
            <span className="steam-particle steam-particle-3" />
          </div>
          <span
            ref={wordmarkRef}
            className="font-display text-foreground relative text-3xl font-semibold"
          >
            {siteConfig.name}
          </span>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute bottom-8 rounded-md px-3 py-1.5 font-mono text-xs tracking-widest uppercase underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]"
        >
          Skip intro
        </button>
      </div>
    );
  },
);
