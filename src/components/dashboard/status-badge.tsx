import { statusLabel, statusStyle } from "@/lib/operator/helpers";
import type { AppointmentStatus } from "@/lib/operator/types";

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(status)}`}>
      {statusLabel(status)}
    </span>
  );
}
