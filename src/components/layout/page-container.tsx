import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type PageContainerSize = "narrow" | "default" | "wide" | "full";

const sizeClasses: Record<PageContainerSize, string> = {
  narrow: "max-w-4xl",
  default: "max-w-7xl",
  wide: "max-w-screen-2xl",
  full: "max-w-none",
};

export type PageContainerProps = ComponentProps<"div"> & {
  size?: PageContainerSize;
};

export function PageContainer({ size = "default", className, ...props }: PageContainerProps) {
  return (
    <div
      className={cn("mx-auto w-full px-4 sm:px-6 lg:px-8", sizeClasses[size], className)}
      {...props}
    />
  );
}
