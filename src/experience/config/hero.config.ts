import type { FoodModelType } from "@/lib/3d/food-model-registry";
import type { CameraPresetName } from "../registry/camera-presets";

export interface HeroCta {
  label: string;
  href: string;
  variant: "default" | "glass";
}

export interface HeroBeatConfig {
  id: string;
  duration: number;
  ease?: string;
}

export const HERO_CONFIG = {
  title: "Modern Indian Cuisine, Reimagined",
  subtitle:
    "A cinematic dining experience where craft meets fire — Goswami Cafe brings the tandoor into the light.",
  ctas: [
    { label: "View Menu", href: "/menu", variant: "default" },
    { label: "Reserve a Table", href: "/reservations", variant: "glass" },
  ] as HeroCta[],
  featuredFoods: ["noodles", "coffee", "burger", "pizza"] as FoodModelType[],
  cameraPreset: "HERO" as CameraPresetName,
  introEnabled: true,
  lightingPreset: "warm-key",
};

export const FOOD_STAGE_CONFIG = {
  title: "Every Dish, Center Stage",
  subtitle: "The full kitchen, in three dimensions.",
  featuredFoods: [
    "noodles",
    "coffee",
    "burger",
    "pizza",
    "momos",
  ] as FoodModelType[],
  cameraPreset: "FOOD_STAGE" as CameraPresetName,
};

export const HERO_TIMELINE_BEATS: HeroBeatConfig[] = [
  { id: "black-screen", duration: 0.4 },
  { id: "logo-reveal", duration: 0.8, ease: "power2.out" },
  { id: "steam", duration: 0.6 },
  { id: "overlay-lift-dishes-in", duration: 1.1, ease: "power1.out" },
  { id: "nav-fade", duration: 0.5 },
  { id: "cta-buttons", duration: 0.6, ease: "power2.out" },
  { id: "scroll-indicator", duration: 0.4 },
];
