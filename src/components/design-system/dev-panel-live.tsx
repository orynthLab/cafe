"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useActiveBreakpoint } from "@/hooks/use-active-breakpoint";

export function DevPanelLive() {
  const { resolvedTheme } = useTheme();
  const breakpoint = useActiveBreakpoint();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <dl className="border-border bg-card grid grid-cols-2 gap-4 rounded-lg border p-4 font-mono text-sm sm:grid-cols-4">
      <div>
        <dt className="text-muted-foreground text-xs uppercase">Theme</dt>
        <dd className="font-semibold">{mounted ? resolvedTheme : "—"}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs uppercase">Breakpoint</dt>
        <dd className="font-semibold">{breakpoint}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs uppercase">FPS</dt>
        <dd className="font-semibold">
          <a href="#3d-showcase" className="text-primary underline">
            See 3D Showcase
          </a>
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs uppercase">Perf Stats</dt>
        <dd className="font-semibold">
          <a href="#3d-showcase" className="text-primary underline">
            See 3D Showcase
          </a>
        </dd>
      </div>
    </dl>
  );
}
