import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface TokenSwatchProps {
  name: string;
  value: string;
  swatchClassName?: string;
  swatchStyle?: CSSProperties;
}

export function TokenSwatch({
  name,
  value,
  swatchClassName,
  swatchStyle,
}: TokenSwatchProps) {
  return (
    <div className="border-border flex flex-col gap-2 rounded-lg border p-3">
      <div
        className={cn(
          "border-border h-16 w-full rounded-md border",
          swatchClassName,
        )}
        style={swatchStyle}
      />
      <div>
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-muted-foreground font-mono text-xs">{value}</p>
      </div>
    </div>
  );
}
