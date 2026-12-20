import type { AppointmentStatus } from "./types";

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-violet-100 text-violet-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-rose-100 text-rose-800",
};

const TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING_PAYMENT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function statusStyle(status: AppointmentStatus): string {
  return STATUS_STYLES[status] ?? "bg-muted text-foreground";
}

export function statusLabel(status: AppointmentStatus): string {
  return status.replaceAll("_", " ");
}

export function nextStatuses(status: AppointmentStatus): AppointmentStatus[] {
  return TRANSITIONS[status] ?? [];
}

export function canRecordConsultation(status: AppointmentStatus): boolean {
  return status === "IN_PROGRESS" || status === "COMPLETED";
}

export function money(value: number, currency = "BDT"): string {
  return `${currency} ${Number(value ?? 0).toLocaleString("en-US")}`;
}

export function formatDateTime(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}
