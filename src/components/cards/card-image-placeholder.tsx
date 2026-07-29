import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CardImagePlaceholderProps {
  icon: LucideIcon;
  src?: string;
  alt?: string;
  className?: string;
}

export function CardImagePlaceholder({
  icon: Icon,
  src,
  alt = "",
  className,
}: CardImagePlaceholderProps) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- placeholder-or-src source is not a known static/remote asset yet
      <img
        src={src}
        alt={alt}
        className={cn("aspect-[4/3] w-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "from-primary/30 to-accent/30 flex aspect-[4/3] items-center justify-center bg-gradient-to-br",
        className,
      )}
      aria-hidden={!alt}
    >
      <Icon className="text-foreground/40 size-10" />
    </div>
  );
}
