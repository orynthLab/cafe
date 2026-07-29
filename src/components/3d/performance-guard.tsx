"use client";

import type { ReactNode } from "react";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  PerformanceMonitor,
} from "@react-three/drei";

export interface PerformanceGuardProps {
  children: ReactNode;
  onDecline?: () => void;
  onIncline?: () => void;
}

export function PerformanceGuard({
  children,
  onDecline,
  onIncline,
}: PerformanceGuardProps) {
  return (
    <PerformanceMonitor onDecline={onDecline} onIncline={onIncline}>
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      {children}
    </PerformanceMonitor>
  );
}
