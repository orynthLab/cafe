"use client";

import { useState } from "react";
import { QuantitySelector } from "@/components/ui/quantity-selector";

export function QuantitySelectorDemo() {
  const [value, setValue] = useState(1);
  return <QuantitySelector value={value} onChange={setValue} />;
}
