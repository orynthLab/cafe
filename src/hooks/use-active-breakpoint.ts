"use client";

import { useEffect, useState } from "react";

const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS | "base";

export function useActiveBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("base");

  useEffect(() => {
    const queries = (
      Object.entries(BREAKPOINTS) as [Exclude<Breakpoint, "base">, number][]
    ).map(([name, width]) => ({
      name,
      mql: window.matchMedia(`(min-width: ${width}px)`),
    }));

    function update() {
      const active = queries.filter((q) => q.mql.matches).map((q) => q.name);
      setBreakpoint(active.length > 0 ? active[active.length - 1] : "base");
    }

    update();
    queries.forEach(({ mql }) => mql.addEventListener("change", update));
    return () => {
      queries.forEach(({ mql }) => mql.removeEventListener("change", update));
    };
  }, []);

  return breakpoint;
}
