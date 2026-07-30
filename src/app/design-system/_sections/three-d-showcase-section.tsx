"use client";

import dynamic from "next/dynamic";
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { LoadingScreen } from "@/components/loading/loading-screen";
import { useSceneLoadingProgress } from "@/hooks/use-scene-loading-progress";

function ThreeDShowcaseLoadingFallback() {
  const progress = useSceneLoadingProgress();
  return <LoadingScreen progress={progress} message="Loading 3D scene..." />;
}

const ThreeDShowcase = dynamic(
  () => import("./three-d-showcase").then((mod) => mod.ThreeDShowcase),
  {
    ssr: false,
    loading: () => <ThreeDShowcaseLoadingFallback />,
  },
);

export function ThreeDShowcaseSection() {
  return (
    <ShowcaseSection
      id="3d-showcase"
      title="3D Showcase"
      description="Every FoodModel placeholder in one Scene3D — pick a dish to see the CameraController focus it, with steam, reflection floor, and HDRI lighting all active. DevStats (dev-only) and the dev-only orbit controls are already built into Scene3D."
    >
      <div className="border-border h-[520px] w-full overflow-hidden rounded-lg border">
        <ThreeDShowcase />
      </div>
    </ShowcaseSection>
  );
}
