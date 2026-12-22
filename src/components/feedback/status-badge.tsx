import { appointmentStatusStyle } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", appointmentStatusStyle(status), className)}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
