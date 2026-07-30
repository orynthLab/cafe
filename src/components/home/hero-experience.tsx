"use client";

import dynamic from "next/dynamic";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Group } from "three";
import { SiteHeader } from "@/components/layout/site-header";
import { LoadingScreen } from "@/components/loading/loading-screen";
import { useSceneLoadingProgress } from "@/hooks/use-scene-loading-progress";
import { useActiveBreakpoint } from "@/hooks/use-active-breakpoint";
import { useExperienceEngine } from "@/experience/engine/use-experience-engine";
import { useTimelineManager } from "@/experience/timeline/use-timeline-manager";
import { heroScene } from "@/experience/scenes/hero-scene";
import { foodStageScene } from "@/experience/scenes/food-stage-scene";
import {
  HERO_CONFIG,
  FOOD_STAGE_CONFIG,
} from "@/experience/config/hero.config";
import { IntroOverlay } from "./intro-overlay";
import { HeroContent } from "./hero-content";
import { FoodStageContent } from "./food-stage-content";
import type { HeroCanvasDish } from "./hero-canvas";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

const HeroCanvas = dynamic(
  () => import("./hero-canvas").then((mod) => mod.HeroCanvas),
  { ssr: false },
);

function HeroCanvasLoadingFallback() {
  const progress = useSceneLoadingProgress();
  return <LoadingScreen progress={progress} message="Loading dishes..." />;
}

const DISH_X: Record<FoodModelType, number> = {
  noodles: -4,
  coffee: -2,
  burger: 0,
  pizza: 2,
  momos: 4,
};

const SCENES = [heroScene, foodStageScene];

function dishesFor(types: FoodModelType[]): HeroCanvasDish[] {
  return types.map((type) => ({ type, x: DISH_X[type] }));
}

export function HeroExperience() {
  const breakpoint = useActiveBreakpoint();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const overlayRootRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const headerWrapperRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const dishGroupRefs = useRef<(Group | null)[]>([]);
  const [dishesReady, setDishesReady] = useState(false);

  const engine = useExperienceEngine({ scenes: SCENES });

  const timeline = useTimelineManager({
    refs: {
      overlayRootRef,
      wordmarkRef,
      headerWrapperRef,
      heroContentRef,
      scrollIndicatorRef,
      dishGroupRefs,
    },
    events: engine.events,
    dishesReady,
    onIntroComplete: engine.completeIntro,
  });

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const sentinel = wrapper?.querySelector("[data-food-stage-sentinel]");
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          engine.goToScene(foodStageScene.id);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [engine]);

  const handleDishesReady = useCallback(() => setDishesReady(true), []);
  const handleSelectDish = useCallback(() => {
    // Visual selection + FOOD_SELECTED event only in this sub-project — see
    // food-stage-content.tsx for why per-dish camera focus isn't wired yet.
  }, []);

  const isFoodStage = engine.activeSceneId === foodStageScene.id;
  const dishes = isFoodStage
    ? dishesFor(FOOD_STAGE_CONFIG.featuredFoods)
    : dishesFor(HERO_CONFIG.featuredFoods);

  return (
    <div ref={wrapperRef} className="relative h-[180vh]">
      <div ref={headerWrapperRef}>
        <SiteHeader />
      </div>

      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {breakpoint === "base" ? (
          <div
            aria-hidden
            className="from-primary/20 via-background to-background absolute inset-0 bg-gradient-to-b"
          />
        ) : (
          <Suspense fallback={<HeroCanvasLoadingFallback />}>
            <HeroCanvas
              dishes={dishes}
              cameraPreset={isFoodStage ? "FOOD_STAGE" : "HERO"}
              dishGroupRefs={dishGroupRefs}
              onReady={handleDishesReady}
            />
          </Suspense>
        )}

        <motion.div
          animate={{ opacity: isFoodStage ? 0 : 1 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <HeroContent
            containerRef={heroContentRef}
            scrollIndicatorRef={scrollIndicatorRef}
          />
        </motion.div>

        <motion.div
          animate={{ opacity: isFoodStage ? 1 : 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <FoodStageContent
            events={engine.events}
            onSelectDish={handleSelectDish}
          />
        </motion.div>
      </div>

      <div data-food-stage-sentinel className="absolute top-1/2 h-px w-full" />

      {timeline.isIntroPlaying && (
        <IntroOverlay
          ref={overlayRootRef}
          wordmarkRef={wordmarkRef}
          onSkip={timeline.skip}
        />
      )}
    </div>
  );
}
