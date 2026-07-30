import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { TokenSwatch } from "@/components/design-system/token-swatch";
import { PropsTable } from "@/components/design-system/props-table";
import {
  COLOR_TOKENS,
  SEMANTIC_COLOR_TOKENS,
  RADIUS_SCALE,
  SHADOW_SCALE,
  MOTION_TOKENS,
} from "@/components/design-system/design-tokens-data";
import { SpacingScale } from "@/components/design-system/spacing-scale";

export function DesignTokensSection() {
  return (
    <ShowcaseSection
      id="design-tokens"
      title="Design Tokens"
      description="The Spice & Ember palette, type scale, spacing, radius, shadow, and motion tokens every component in this system is built from."
    >
      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Brand Colors
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {COLOR_TOKENS.map((token) => (
            <TokenSwatch
              key={token.cssVar}
              name={token.name}
              value={`${token.hex} · var(${token.cssVar})`}
              swatchStyle={{ backgroundColor: token.hex }}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Semantic Colors
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {SEMANTIC_COLOR_TOKENS.map((token) => (
            <TokenSwatch
              key={token.cssVar}
              name={token.name}
              value={`var(${token.cssVar})`}
              swatchClassName={token.swatchClass}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Typography
        </h3>
        <div className="flex flex-col gap-4">
          <p className="font-display text-4xl font-semibold">
            Display XL — Fraunces
          </p>
          <p className="font-display text-2xl font-semibold">
            Display LG — Fraunces
          </p>
          <p className="font-display text-xl font-medium">H1 / H2 — Fraunces</p>
          <p className="font-sans text-base">Body — Work Sans</p>
          <p className="text-muted-foreground font-sans text-sm">
            Caption — Work Sans
          </p>
          <p className="font-mono text-sm">Mono Text — IBM Plex Mono</p>
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Spacing
        </h3>
        <SpacingScale />
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Radius
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {RADIUS_SCALE.map((radius) => (
            <TokenSwatch
              key={radius.name}
              name={radius.name}
              value={`${radius.className} · ${radius.value}`}
              swatchClassName={`bg-primary ${radius.className}`}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Shadows
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {SHADOW_SCALE.map((shadow) => (
            <TokenSwatch
              key={shadow.name}
              name={shadow.name}
              value={shadow.className}
              swatchClassName={`bg-card rounded-lg ${shadow.className}`}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Motion Tokens
        </h3>
        <PropsTable
          columns={{ type: "Duration", default: "Easing" }}
          rows={MOTION_TOKENS.map((token) => ({
            name: token.name,
            type: token.duration,
            default: token.easing,
            description: token.usage,
          }))}
        />
      </div>
    </ShowcaseSection>
  );
}
