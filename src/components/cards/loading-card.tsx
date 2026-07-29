import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface LoadingCardProps {
  className?: string;
}

export function LoadingCard({ className }: LoadingCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)} aria-hidden>
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <CardHeader className="pt-6">
        <Skeleton className="h-5 w-2/3" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full" />
      </CardContent>
      <CardFooter className="pb-6">
        <Skeleton className="h-4 w-16" />
      </CardFooter>
    </Card>
  );
}
