import { appointmentStatusStyle } from "@/lib/status-styles";
import type { AppointmentStatus } from "./types";

const TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING_PAYMENT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function statusStyle(status: AppointmentStatus): string {
  return appointmentStatusStyle(status);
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
