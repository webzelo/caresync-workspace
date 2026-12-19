import Link from "next/link";
import { HeartPulseIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type LogoProps = {
  compact?: boolean;
  className?: string;
};

export function Logo({ compact = false, className }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", className)}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
        <HeartPulseIcon className="size-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-lg font-semibold tracking-tight text-foreground">CareSync</span>
        {!compact && (
          <span className="mt-1 text-xs font-medium text-muted-foreground">Specialist care, simplified</span>
        )}
      </span>
      <span className="sr-only">Home</span>
    </Link>
  );
}
