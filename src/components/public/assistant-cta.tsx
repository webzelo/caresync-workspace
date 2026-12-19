"use client";

import { ArrowRightIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function AssistantCta() {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => toast.info("The AI Health Assistant opens in a later stage.")}
    >
      Ask a health question
      <ArrowRightIcon aria-hidden="true" />
    </Button>
  );
}
