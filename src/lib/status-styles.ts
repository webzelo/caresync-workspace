export const APPOINTMENT_STATUS_STYLES: Record<string, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  CONFIRMED: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  IN_PROGRESS: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  COMPLETED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  CANCELLED: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
};

export function appointmentStatusStyle(status: string): string {
  return APPOINTMENT_STATUS_STYLES[status] ?? "bg-muted text-foreground";
}
