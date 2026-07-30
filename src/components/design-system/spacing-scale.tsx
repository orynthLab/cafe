import { SPACING_SCALE } from "./design-tokens-data";

export function SpacingScale() {
  return (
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
  );
}
