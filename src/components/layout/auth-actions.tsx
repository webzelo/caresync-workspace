import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AuthActionsProps = {
  className?: string;
  onNavigate?: () => void;
};

export function AuthActions({ className, onNavigate }: AuthActionsProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button asChild variant="ghost" size="sm">
        <Link href="/login" onClick={onNavigate}>
          Log in
        </Link>
      </Button>
      <Button asChild size="sm">
        <Link href="/register" onClick={onNavigate}>
          Register
        </Link>
      </Button>
    </div>
  );
}

