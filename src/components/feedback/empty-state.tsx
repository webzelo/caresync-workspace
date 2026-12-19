import type { ReactNode } from "react";
import { InboxIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <Card role="status" className={cn("mx-auto w-full max-w-xl shadow-card", className)}>
      <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
          {icon ?? <InboxIcon className="size-6" aria-hidden="true" />}
        </span>
        <h2 className="font-heading text-lg font-semibold tracking-tight">{title}</h2>
        <p className="max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
        {action && <div className="mt-3">{action}</div>}
      </CardContent>
    </Card>
  );
}
