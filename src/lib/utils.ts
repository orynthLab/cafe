import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clampProgress(progress?: number): number | undefined {
  if (typeof progress !== "number") return undefined;
  return Math.min(100, Math.max(0, progress));
}
