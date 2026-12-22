import type { NamedRef } from "./types";

export function formatMoney(value: number, currency = "BDT"): string {
  return `${currency} ${Number(value ?? 0).toLocaleString("en-US")}`;
}

export function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}


export function label(value?: string | null): string {
  if (value == null) return "-";

  return value.replaceAll("_", " ");
}


export function nameOf(value: NamedRef | undefined): string {
  if (!value) return "-";
  if (typeof value === "string") return value;
  return value.name ?? "-";
}

export function refName(value: { appointmentRef?: string; patientName?: string } | string | undefined): string {
  if (!value) return "-";
  if (typeof value === "string") return value;
  return value.appointmentRef ?? value.patientName ?? "-";
}

export function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  if (["APPROVED", "PAID", "COMPLETED", "RESOLVED"].includes(status)) return "default";
  if (["PENDING", "PENDING_PAYMENT", "CONFIRMED", "INITIATED", "VALIDATION_PENDING", "IN_PROGRESS"].includes(status)) return "secondary";
  if (["REJECTED", "SUSPENDED", "CANCELLED", "FAILED", "ABSENT"].includes(status)) return "destructive";
  return "outline";
}
