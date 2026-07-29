import { Image as ImageIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CardImagePlaceholder } from "./card-image-placeholder";
import { cn } from "@/lib/utils";

export interface GalleryCardProps {
  caption: string;
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
}

export function GalleryCard({
  caption,
  imageSrc,
  imageAlt = caption,
  className,
}: GalleryCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)}>
      <CardImagePlaceholder icon={ImageIcon} src={imageSrc} alt={imageAlt} />
      <p className="text-muted-foreground px-4 py-3 text-center font-mono text-xs">
        {caption}
      </p>
    </Card>
  );
}
