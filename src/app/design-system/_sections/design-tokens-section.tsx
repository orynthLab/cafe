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
              value={token.hex}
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
          Radius
        </h3>
        <div className="flex flex-wrap gap-4">
          {RADIUS_SCALE.map((radius) => (
            <div key={radius.name} className="flex flex-col items-center gap-2">
              <div className={`bg-primary size-16 ${radius.className}`} />
              <span className="text-muted-foreground font-mono text-xs">
                {radius.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Shadows
        </h3>
        <div className="flex flex-wrap gap-6">
          {SHADOW_SCALE.map((shadow) => (
            <div key={shadow.name} className="flex flex-col items-center gap-2">
              <div
                className={`bg-card size-16 rounded-lg ${shadow.className}`}
              />
              <span className="text-muted-foreground font-mono text-xs">
                {shadow.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Motion Tokens
        </h3>
        <PropsTable
          rows={MOTION_TOKENS.map((token) => ({
            name: token.name,
            type: token.duration,
            default: token.easing,
            description: "duration / easing",
          }))}
        />
      </div>
    </ShowcaseSection>
  );
}
