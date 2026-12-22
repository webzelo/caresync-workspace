"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import type { InitiatePaymentResponse } from "@/lib/payments/types";

type Appointment = { _id:string; appointmentRef:string; date:string; startTime:string; endTime:string; mode:string; status:string; paymentStatus:string; consultationFee:number; symptoms?:string; medicalHistoryNote?:string; cancelReason?:string; doctorId?:string; slotId?:string };

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string,string> = {
    PENDING_PAYMENT: "bg-amber-100 text-amber-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    IN_PROGRESS: "bg-violet-100 text-violet-800",
    COMPLETED: "bg-emerald-100 text-emerald-800",
    CANCELLED: "bg-rose-100 text-rose-800",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? "bg-muted text-foreground"}`}>{status.replaceAll("_"," ")}</span>;
}

export default function AppointmentDetailPage() {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const router = useRouter();
  const [item, setItem] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Appointment>(`/api/v1/appointments/me/${appointmentId}`, {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) { setError(res.message || "Appointment not found"); toast.error(res.message || "Appointment not found"); return; }
      setItem(res.data);
    })();
    return () => { active = false; };
  }, [appointmentId, router]);

  async function cancel() {
    if (!item || item.status !== "PENDING_PAYMENT") return;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    setBusy(true);
    const res = await apiFetch(`/api/v1/appointments/me/${appointmentId}/cancel`, { method: "PATCH" }, token);
    setBusy(false);
    if (!res.success) { toast.error(res.message || "Could not cancel appointment"); return; }
    toast.success("Appointment cancelled");
    router.refresh();
    setItem((prev) => prev ? { ...prev, status: "CANCELLED", paymentStatus: "CANCELLED" } : prev);
  }

  async function payNow() {
    if (!item) return;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    setPaying(true);
    const res = await apiFetch<InitiatePaymentResponse>(`/api/v1/payments/initiate`, {
      method: "POST",
      body: JSON.stringify({ appointmentId: item._id }),
    }, token);
    setPaying(false);
    if (!res.success || !res.data) {
      toast.error(res.message || "Could not start payment");
      return;
    }
    if (res.data.alreadyPaid) {
      toast.success("This appointment is already paid.");
      router.push("/user/payments");
      return;
    }
    if (!res.data.gatewayUrl) {
      toast.error("Payment gateway URL was not returned.");
      return;
    }
    toast.message("Redirecting to secure SSLCommerz checkout...");
    window.location.assign(res.data.gatewayUrl);
  }

  const canPay = !!item && item.status === "PENDING_PAYMENT" && item.paymentStatus !== "PAID";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Appointment details</h1>
          <p className="text-sm text-muted-foreground">Review status, payment, and visit information.</p>
        </div>
        <Button asChild variant="outline"><Link href="/user/appointments">Back to appointments</Link></Button>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading appointment...</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {item ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>{item.appointmentRef}</CardTitle>
                <CardDescription>{item.date} · {item.startTime}–{item.endTime} · {item.mode.replaceAll("_"," ")}</CardDescription>
              </div>
              <StatusBadge status={item.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Payment status</p><p className="mt-1 font-medium">{item.paymentStatus}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Consultation fee</p><p className="mt-1 font-medium">BDT {item.consultationFee}</p></div>
            </div>
            {item.symptoms ? <div><p className="font-medium">Symptoms / reason</p><p className="mt-1 text-muted-foreground whitespace-pre-wrap">{item.symptoms}</p></div> : null}
            {item.medicalHistoryNote ? <div><p className="font-medium">Medical history note</p><p className="mt-1 text-muted-foreground whitespace-pre-wrap">{item.medicalHistoryNote}</p></div> : null}
            {item.cancelReason ? <div><p className="font-medium">Cancellation reason</p><p className="mt-1 text-muted-foreground whitespace-pre-wrap">{item.cancelReason}</p></div> : null}

            {canPay ? (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <p className="font-medium">Payment required to confirm this appointment</p>
                <p className="mt-1 text-muted-foreground">You will be redirected to SSLCommerz sandbox checkout. The appointment is confirmed only after server-side payment validation.</p>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              {canPay ? <Button onClick={payNow} disabled={paying}>{paying ? "Starting payment..." : "Pay with SSLCommerz"}</Button> : null}
              {item.status === "PENDING_PAYMENT" ? <Button variant="outline" onClick={cancel} disabled={busy}>{busy ? "Cancelling..." : "Cancel appointment"}</Button> : null}
              <Button asChild variant="outline"><Link href="/user/payments">Payment history</Link></Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
