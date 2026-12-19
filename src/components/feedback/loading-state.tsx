import { LoaderCircleIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type LoadingStateProps = {
  title?: string;
  description?: string;
  variant?: "cards" | "table";
  className?: string;
};

export function LoadingState({
  title = "Loading CareSync",
  description = "Preparing your care information…",
  variant = "cards",
  className,
}: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className={cn("mx-auto w-full max-w-5xl", className)}>
      <div className="mb-6 flex items-center gap-3">
        <LoaderCircleIcon className="size-5 animate-spin text-primary" aria-hidden="true" />
        <div>
          <p className="font-heading text-base font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <span className="sr-only">Loading</span>
      </div>

      {variant === "table" ? (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full rounded-lg" />
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <Card key={card} className="h-full">
              <CardContent className="space-y-3 py-6">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
