import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { PropsTable } from "@/components/design-system/props-table";
import { DevPanelLive } from "@/components/design-system/dev-panel-live";
import { SEMANTIC_COLOR_TOKENS } from "@/components/design-system/design-tokens-data";
import { SpacingScale } from "@/components/design-system/spacing-scale";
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
          columns={{ type: "Min width", default: "Prefix" }}
          rows={[
            {
              name: "sm",
              type: "640px",
              default: "sm:",
              description: "Small tablets and up",
            },
            {
              name: "md",
              type: "768px",
              default: "md:",
              description: "Tablets and up",
            },
            {
              name: "lg",
              type: "1024px",
              default: "lg:",
              description: "Laptops and up",
            },
            {
              name: "xl",
              type: "1280px",
              default: "xl:",
              description: "Desktops and up",
            },
            {
              name: "2xl",
              type: "1536px",
              default: "2xl:",
              description: "Large desktops and up",
            },
          ]}
        />
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Spacing Scale
        </h3>
        <SpacingScale />
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          CSS Variables
        </h3>
        <PropsTable
          columns={{ type: "Kind" }}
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
