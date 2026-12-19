"use client";

import { ArrowRightIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type AssistantCtaProps = {
  size?: "default" | "sm" | "lg";
  className?: string;
};

export function AssistantCta({ size = "default", className }: AssistantCtaProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      className={className}
      onClick={() => toast.info("The AI Health Assistant opens in a later stage.")}
    >
      Ask a health question
      <ArrowRightIcon aria-hidden="true" />
    </Button>
  );
}
