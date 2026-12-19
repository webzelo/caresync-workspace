import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type HeadingLevel = 1 | 2 | 3;
type EyebrowVariant = "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";

const headingClasses: Record<HeadingLevel, string> = {
  1: "text-4xl sm:text-5xl lg:text-6xl",
  2: "text-3xl sm:text-4xl",
  3: "text-2xl sm:text-3xl",
};

export type SectionHeaderProps = {
  title: string;
  eyebrow?: ReactNode;
  eyebrowVariant?: EyebrowVariant;
  description?: ReactNode;
  align?: "start" | "center";
  action?: ReactNode;
  headingLevel?: HeadingLevel;
  id?: string;
  className?: string;
};

export function SectionHeader({
  title,
  eyebrow,
  eyebrowVariant = "secondary",
  description,
  align = "start",
  action,
  headingLevel = 2,
  id,
  className,
}: SectionHeaderProps) {
  const Heading = headingLevel === 1 ? "h1" : headingLevel === 3 ? "h3" : "h2";
  const centered = align === "center";

  return (
    <div
      className={cn("flex flex-col gap-3", centered && "items-center text-center", className)}
    >
      {eyebrow && (
        <Badge variant={eyebrowVariant} className="w-fit px-3 py-1">
          {eyebrow}
        </Badge>
      )}

      <Heading
        id={id}
        className={cn(
          "font-heading font-semibold tracking-tight text-foreground",
          headingClasses[headingLevel],
        )}
      >
        {title}
      </Heading>

      {description && (
        <p
          className={cn(
            "max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base",
            centered && "mx-auto",
          )}
        >
          {description}
        </p>
      )}

      {action && <div className={cn("mt-1", centered && "mx-auto w-full")}>{action}</div>}
    </div>
  );
}
