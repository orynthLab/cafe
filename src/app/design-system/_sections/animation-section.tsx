import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import {
  MotionReveal,
  type MotionRevealVariant,
} from "@/components/motion/motion-reveal";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { Button } from "@/components/ui/button";
import { GlassReflectionDemo } from "./glass-reflection-demo";

const REVEAL_VARIANTS: MotionRevealVariant[] = [
  "fade",
  "slide-up",
  "slide-down",
  "slide-left",
  "slide-right",
  "scale",
];

export function AnimationSection() {
  return (
    <ShowcaseSection
      id="animation"
      title="Animation Showcase"
      description="MotionReveal, GlassReflection, and MagneticButton — plus a pointer to the 3D Showcase for Floating, which is built for meshes, not DOM elements."
    >
      <ComponentDemo
        name="MotionReveal"
        description="Scroll this section into view to see each variant trigger."
        props={[
          {
            name: "variant",
            type: REVEAL_VARIANTS.join(" | "),
            default: "fade",
            description: "Reveal style",
          },
          {
            name: "duration",
            type: "number",
            default: "0.5",
            description: "Seconds",
          },
          {
            name: "delay",
            type: "number",
            default: "0",
            description: "Seconds",
          },
        ]}
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {REVEAL_VARIANTS.map((variant) => (
            <MotionReveal key={variant} variant={variant}>
              <div className="border-border bg-card flex h-20 items-center justify-center rounded-lg border font-mono text-xs">
                {variant}
              </div>
            </MotionReveal>
          ))}
        </div>
      </ComponentDemo>

      <ComponentDemo
        name="GlassReflection"
        description="Hover the panel to see the sheen sweep."
      >
        <GlassReflectionDemo />
      </ComponentDemo>

      <ComponentDemo name="MagneticButton">
        <MagneticButton>
          <Button variant="glass">Move your cursor here</Button>
        </MagneticButton>
      </ComponentDemo>

      <ComponentDemo name="Floating">
        <p className="text-muted-foreground text-sm">
          Floating is GSAP-driven and built for 3D meshes (via{" "}
          <code className="font-mono">useFloatingAnimation</code>), not DOM
          elements — see it on every dish in the{" "}
          <a href="#3d-showcase" className="text-primary underline">
            3D Showcase
          </a>{" "}
          below.
        </p>
      </ComponentDemo>
    </ShowcaseSection>
  );
}
