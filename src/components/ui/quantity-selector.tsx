"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function clampQuantity(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  step = 1,
  disabled = false,
}: QuantitySelectorProps) {
  function decrement() {
    onChange(clampQuantity(value - step, min, max));
  }

  function increment() {
    onChange(clampQuantity(value + step, min, max));
  }

  return (
    <div
      className="inline-flex items-center gap-2"
      role="group"
      aria-label="Quantity"
    >
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={decrement}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-3.5" />
      </Button>
      <span className="w-8 text-center font-mono text-sm" aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={increment}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}
