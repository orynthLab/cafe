"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/chip";

const INITIAL_CHIPS = ["Spicy", "Vegetarian", "Gluten-free"];

export function ChipDemo() {
  const [chips, setChips] = useState<string[]>(INITIAL_CHIPS);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Chip
          key={chip}
          selected={selected === chip}
          onClick={() =>
            setSelected((current) => (current === chip ? null : chip))
          }
          onRemove={() =>
            setChips((current) => current.filter((c) => c !== chip))
          }
        >
          {chip}
        </Chip>
      ))}
    </div>
  );
}
