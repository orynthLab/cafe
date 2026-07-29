import { clampProgress } from "@/lib/utils";

interface LoadingScreenProps {
  progress?: number;
  message?: string;
}

export function LoadingScreen({
  progress,
  message = "Preparing your table...",
}: LoadingScreenProps) {
  const clampedProgress = clampProgress(progress);

  return (
    <div className="bg-background fixed inset-0 z-50 flex flex-col items-center justify-center gap-6">
      <div className="relative flex items-center justify-center">
        <div
          className="ember-glow bg-primary/40 absolute size-32 rounded-full blur-3xl"
          aria-hidden
        />
        <div className="absolute -top-8 flex gap-2" aria-hidden>
          <span className="steam-particle" />
          <span className="steam-particle steam-particle-2" />
          <span className="steam-particle steam-particle-3" />
        </div>
        <span className="font-display text-foreground relative text-3xl font-semibold">
          Goswami Cafe
        </span>
      </div>

      <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
        {message}
      </p>

      {clampedProgress !== undefined && (
        <div
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="bg-muted h-1 w-48 overflow-hidden rounded-full"
        >
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      )}
    </div>
  );
}
