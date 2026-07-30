import { UtensilsCrossed } from "lucide-react";
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { BUTTON_VARIANTS } from "@/components/design-system/component-variants-data";

export function ButtonsSection() {
  return (
    <ShowcaseSection
      id="buttons"
      title="Buttons"
      description="Every Button variant, size, and state, plus the MagneticButton hover effect."
    >
      <ComponentDemo
        name="Button — variants"
        props={[
          {
            name: "variant",
            type: BUTTON_VARIANTS.join(" | "),
            default: "default",
            description: "Visual style",
          },
          {
            name: "size",
            type: '"default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"',
            default: "default",
            description: "Button size",
          },
          {
            name: "loading",
            type: "boolean",
            default: "false",
            description: "Shows a spinner and aria-busy, disables the button",
          },
          {
            name: "asChild",
            type: "boolean",
            default: "false",
            description: "Render as the child element via Radix Slot",
          },
        ]}
      >
        {BUTTON_VARIANTS.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </ComponentDemo>

      <ComponentDemo name="Button — sizes">
        <Button size="sm">Small</Button>
        <Button size="default">Medium</Button>
        <Button size="lg">Large</Button>
      </ComponentDemo>

      <ComponentDemo name="Button — states">
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
        <Button size="icon" aria-label="Add to order">
          <UtensilsCrossed className="size-4" />
        </Button>
      </ComponentDemo>

      <ComponentDemo
        name="MagneticButton"
        description="Wraps a Button and follows the cursor within its bounds."
        props={[
          {
            name: "strength",
            type: "number",
            default: "0.4",
            description: "How strongly the child follows the cursor",
          },
        ]}
      >
        <MagneticButton>
          <Button variant="glass">Hover me</Button>
        </MagneticButton>
      </ComponentDemo>
    </ShowcaseSection>
  );
}
