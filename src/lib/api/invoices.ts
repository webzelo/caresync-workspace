import { API_BASE } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

export type InvoiceDownloadResult = {
  success: boolean;
  message: string;
  status?: number;
};

export async function downloadAppointmentInvoice(appointmentId: string): Promise<InvoiceDownloadResult> {
  const token = getToken();
  if (!token) return { success: false, message: "Sign in to download your invoice", status: 401 };

  const res = await fetch(`${API_BASE}/api/v1/appointments/me/${appointmentId}/invoice`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const json = (await res.json().catch(() => null)) as { message?: string } | null;
    return {
      success: false,
      message: json?.message || `Could not download invoice (${res.status})`,
      status: res.status,
    };
  }

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const match = /filename="([^"]+)"/.exec(disposition);
  const filename = match?.[1] ?? `CareSync-Invoice-${appointmentId}.pdf`;

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);

  return { success: true, message: "Invoice downloaded" };
}
