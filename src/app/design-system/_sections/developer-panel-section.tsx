import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { PropsTable } from "@/components/design-system/props-table";
import { DevPanelLive } from "@/components/design-system/dev-panel-live";
import {
  SPACING_SCALE,
  SEMANTIC_COLOR_TOKENS,
} from "@/components/design-system/design-tokens-data";
import {
  BUTTON_VARIANTS,
  BADGE_VARIANTS,
  ALERT_VARIANTS,
  CARD_VARIANTS,
} from "@/components/design-system/component-variants-data";

export function DeveloperPanelSection() {
  return (
    <ShowcaseSection
      id="developer-panel"
      title="Developer Panel"
      description="Live environment state plus static reference data for building against this design system."
    >
      <DevPanelLive />

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Breakpoints
        </h3>
        <PropsTable
          rows={[
            { name: "sm", type: "640px", description: "Small tablets and up" },
            { name: "md", type: "768px", description: "Tablets and up" },
            { name: "lg", type: "1024px", description: "Laptops and up" },
            { name: "xl", type: "1280px", description: "Desktops and up" },
            {
              name: "2xl",
              type: "1536px",
              description: "Large desktops and up",
            },
          ]}
        />
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Spacing Scale
        </h3>
        <div className="flex flex-wrap items-end gap-3">
          {SPACING_SCALE.map((step) => (
            <div key={step} className="flex flex-col items-center gap-1">
              <div
                className="bg-primary w-4"
                style={{ height: `calc(var(--spacing) * ${step})` }}
              />
              <span className="text-muted-foreground font-mono text-xs">
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          CSS Variables
        </h3>
        <PropsTable
          rows={SEMANTIC_COLOR_TOKENS.map((token) => ({
            name: token.cssVar,
            type: "color",
            description: token.name,
          }))}
        />
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Component Variants
        </h3>
        <PropsTable
          rows={[
            {
              name: "Button",
              type: BUTTON_VARIANTS.join(" | "),
              description: "variant prop",
            },
            {
              name: "Badge",
              type: BADGE_VARIANTS.join(" | "),
              description: "variant prop",
            },
            {
              name: "Alert",
              type: ALERT_VARIANTS.join(" | "),
              description: "variant prop",
            },
            {
              name: "Card",
              type: CARD_VARIANTS.join(" | "),
              description: "variant prop",
            },
          ]}
        />
      </div>
    </ShowcaseSection>
  );
}
