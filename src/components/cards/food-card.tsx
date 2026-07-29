import type { LucideIcon } from "lucide-react";
import { UtensilsCrossed } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CardImagePlaceholder } from "./card-image-placeholder";
import { cn } from "@/lib/utils";

export interface FoodCardProps {
  name: string;
  price: string;
  description?: string;
  icon?: LucideIcon;
  imageSrc?: string;
  imageAlt?: string;
  badgeLabel?: string;
  badgeVariant?: "spicy" | "fresh" | "gold";
  className?: string;
}

export function FoodCard({
  name,
  price,
  description,
  icon = UtensilsCrossed,
  imageSrc,
  imageAlt = name,
  badgeLabel,
  badgeVariant = "spicy",
  className,
}: FoodCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)}>
      <CardImagePlaceholder icon={icon} src={imageSrc} alt={imageAlt} />
      <CardHeader className="pt-6">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-display text-lg">{name}</CardTitle>
          {badgeLabel && <Badge variant={badgeVariant}>{badgeLabel}</Badge>}
        </div>
      </CardHeader>
      {description && (
        <CardContent>
          <p className="text-muted-foreground text-sm">{description}</p>
        </CardContent>
      )}
      <CardFooter className="pb-6">
        <span className="font-mono text-base font-semibold">{price}</span>
      </CardFooter>
    </Card>
  );
}
