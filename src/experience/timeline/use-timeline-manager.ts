"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import gsap from "gsap";
import type { Group } from "three";
import { useIntroPlayed } from "@/hooks/use-intro-played";
import type { ExperienceEventBus } from "../engine/experience-events";
import { HERO_TIMELINE_BEATS } from "../config/hero.config";

export interface HeroTimelineRefs {
  overlayRootRef: RefObject<HTMLDivElement | null>;
  wordmarkRef: RefObject<HTMLSpanElement | null>;
  headerWrapperRef: RefObject<HTMLDivElement | null>;
  heroContentRef: RefObject<HTMLDivElement | null>;
  scrollIndicatorRef: RefObject<HTMLDivElement | null>;
  dishGroupRefs: RefObject<(Group | null)[]>;
}

export interface UseTimelineManagerOptions {
  refs: HeroTimelineRefs;
  events: ExperienceEventBus;
  dishesReady: boolean;
  onIntroComplete: () => void;
}

export interface TimelineManager {
  isIntroPlaying: boolean;
  skip: () => void;
}

export function useTimelineManager({
  refs,
  events,
  dishesReady,
  onIntroComplete,
}: UseTimelineManagerOptions): TimelineManager {
  const { introPlayed, markIntroPlayed } = useIntroPlayed();
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isIntroPlaying, setIsIntroPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const completedRef = useRef(false);
  const skipRef = useRef<() => void>(() => {});

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    setMounted(true);
  }, []);

  const complete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setCompleted(true);
    setIsIntroPlaying(false);
    markIntroPlayed();
    events.emit("INTRO_FINISHED", undefined);
    onIntroComplete();
  }, [markIntroPlayed, events, onIntroComplete]);

  useEffect(() => {
    if (!mounted || completed) return;

    if (reducedMotion || introPlayed) {
      complete();
      return;
    }

    setIsIntroPlaying(true);
  }, [mounted, completed, reducedMotion, introPlayed, complete]);

  useEffect(() => {
    if (!isIntroPlaying || !dishesReady || completed) return;

    events.emit("INTRO_STARTED", undefined);

    const ctx = gsap.context(() => {
      const dishGroups = (refs.dishGroupRefs.current ?? []).filter(
        (group): group is Group => group !== null,
      );

      gsap.set([refs.headerWrapperRef.current, refs.heroContentRef.current], {
        opacity: 0,
      });
      gsap.set(refs.wordmarkRef.current, { opacity: 0, scale: 0.9 });
      dishGroups.forEach((group) => group.scale.set(0, 0, 0));

      // opacity: 0 alone leaves an element focusable — a keyboard user could
      // tab into the still-present (just invisible) nav links/CTAs behind
      // the overlay. `inert` removes them from the tab order and the
      // accessibility tree until each is actually revealed.
      if (refs.headerWrapperRef.current)
        refs.headerWrapperRef.current.inert = true;
      if (refs.heroContentRef.current) refs.heroContentRef.current.inert = true;

      const [, logo, steam, overlayLift, navFade, cta, scroll] =
        HERO_TIMELINE_BEATS;

      const tl = gsap.timeline({ onComplete: complete });

      tl.to(refs.wordmarkRef.current, {
        opacity: 1,
        scale: 1,
        duration: logo.duration,
        ease: logo.ease ?? "power2.out",
      });
      tl.to({}, { duration: steam.duration });
      tl.to(refs.overlayRootRef.current, {
        autoAlpha: 0,
        duration: overlayLift.duration,
        ease: overlayLift.ease ?? "power1.out",
      });
      dishGroups.forEach((group, index) => {
        tl.to(
          group.scale,
          { x: 1, y: 1, z: 1, duration: 0.6, ease: "back.out(1.4)" },
          `-=${Math.max(overlayLift.duration - index * 0.12, 0.1)}`,
        );
      });
      tl.to(refs.headerWrapperRef.current, {
        opacity: 1,
        duration: navFade.duration,
        onStart: () => {
          if (refs.headerWrapperRef.current) {
            refs.headerWrapperRef.current.inert = false;
          }
        },
      });
      tl.to(refs.heroContentRef.current, {
        opacity: 1,
        duration: cta.duration,
        ease: cta.ease ?? "power2.out",
        onStart: () => {
          if (refs.heroContentRef.current) {
            refs.heroContentRef.current.inert = false;
          }
        },
      });
      tl.to(refs.scrollIndicatorRef.current, {
        opacity: 1,
        duration: scroll.duration,
      });
    });

    skipRef.current = () => {
      ctx.revert();
      if (refs.headerWrapperRef.current)
        refs.headerWrapperRef.current.inert = false;
      if (refs.heroContentRef.current)
        refs.heroContentRef.current.inert = false;
      complete();
    };

    return () => {
      ctx.revert();
      if (refs.headerWrapperRef.current)
        refs.headerWrapperRef.current.inert = false;
      if (refs.heroContentRef.current)
        refs.heroContentRef.current.inert = false;
    };
  }, [isIntroPlaying, dishesReady, completed, refs, events, complete]);

  const skip = useCallback(() => {
    skipRef.current();
  }, []);

  return { isIntroPlaying, skip };
}
