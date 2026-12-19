"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AuthActionsProps = {
  className?: string;
};

export function AuthActions({ className }: AuthActionsProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => toast.info("Login will be enabled with the client auth integration.")}
      >
        Log in
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={() => toast.info("Registration will be enabled with the client auth integration.")}
      >
        Register
      </Button>
    </div>
  );
}
