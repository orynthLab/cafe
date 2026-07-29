import type { LucideIcon } from "lucide-react";
import { LayoutGrid } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CardImagePlaceholder } from "./card-image-placeholder";
import { cn } from "@/lib/utils";

export interface CategoryCardProps {
  name: string;
  itemCount: number;
  icon?: LucideIcon;
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
}

export function CategoryCard({
  name,
  itemCount,
  icon = LayoutGrid,
  imageSrc,
  imageAlt = name,
  className,
}: CategoryCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)}>
      <CardImagePlaceholder icon={icon} src={imageSrc} alt={imageAlt} />
      <CardContent className="py-4 text-center">
        <p className="font-display text-base font-semibold">{name}</p>
        <p className="text-muted-foreground font-mono text-xs">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
      </CardContent>
    </Card>
  );
}
