import { Star, User } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ReviewCardProps {
  reviewerName: string;
  rating: number;
  text: string;
  date: string;
  className?: string;
}

export function ReviewCard({
  reviewerName,
  rating,
  text,
  date,
  className,
}: ReviewCardProps) {
  const clampedRating = Math.min(5, Math.max(0, Math.round(rating)));

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="bg-secondary flex size-9 items-center justify-center rounded-full">
            <User className="text-secondary-foreground size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">{reviewerName}</p>
            <p className="text-muted-foreground font-mono text-xs">{date}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div
          className="flex gap-0.5"
          role="img"
          aria-label={`${clampedRating} out of 5 stars`}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              className={cn(
                "size-4",
                index < clampedRating
                  ? "fill-highlight text-highlight"
                  : "text-muted-foreground",
              )}
            />
          ))}
        </div>
        <p className="text-sm">{text}</p>
      </CardContent>
    </Card>
  );
}
