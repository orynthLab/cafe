"use client";

import { Percent } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface OfferCardProps {
  title: string;
  description: string;
  discountLabel: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  className?: string;
}

export function OfferCard({
  title,
  description,
  discountLabel,
  ctaLabel = "Claim offer",
  onCtaClick,
  className,
}: OfferCardProps) {
  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-display text-lg">{title}</CardTitle>
          <Badge variant="gold">
            <Percent className="size-3" />
            {discountLabel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">{description}</p>
      </CardContent>
      <CardFooter>
        <Button size="sm" onClick={onCtaClick}>
          {ctaLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
