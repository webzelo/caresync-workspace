"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type AssistantCtaProps = {
  size?: "default" | "sm" | "lg";
  className?: string;
};

export function AssistantCta({ size = "default", className }: AssistantCtaProps) {
  return (
    <Button asChild variant="outline" size={size} className={className}>
      <Link href="/ai-health-assistant">
        Ask a health question
        <ArrowRightIcon aria-hidden="true" />
      </Link>
    </Button>
  );
}
