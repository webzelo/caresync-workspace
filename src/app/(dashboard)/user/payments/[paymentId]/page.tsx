"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch, API_BASE } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import type { PaymentStatusResponse } from "@/lib/payments/types";

type Payment = { _id:string; transactionId:string; appointmentId:string; amount:number; currency:string; status:string; gateway:string; createdAt?:string; paidAt?:string; failedAt?:string; cancelledAt?:string; gatewaySessionKey?:string };

export default function PaymentDetailPage() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const router = useRouter();
  const [item, setItem] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Payment>(`/api/v1/payments/me/${paymentId}`, {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) { setError(res.message || "Payment not found"); toast.error(res.message || "Payment not found"); return; }
      setItem(res.data);
    })();
    return () => { active = false; };
  }, [paymentId, router]);

  async function refreshStatus() {
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    setRefreshing(true);
    const res = await apiFetch<PaymentStatusResponse>(`/api/v1/payments/me/${paymentId}/status`, {}, token);
    setRefreshing(false);
    if (!res.success || !res.data) {
      toast.error(res.message || "Could not refresh status");
      return;
    }
    setItem(res.data.payment as Payment);
    toast.success("Payment status refreshed");
  }

  const canRetry = item && item.status !== "PAID";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payment details</h1>
          <p className="text-sm text-muted-foreground">Transaction record and receipt access.</p>
        </div>
        <Button asChild variant="outline"><Link href="/user/payments">Back to payments</Link></Button>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading payment...</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {item ? (
        <Card>
          <CardHeader>
            <CardTitle>{item.transactionId}</CardTitle>
            <CardDescription>{item.gateway} · {item.currency} {item.amount}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Status</p><p className="mt-1 font-medium">{item.status}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Appointment</p><p className="mt-1 font-medium break-all">{item.appointmentId}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Created</p><p className="mt-1 font-medium">{item.createdAt ? new Date(item.createdAt).toLocaleString() : "—"}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Paid at</p><p className="mt-1 font-medium">{item.paidAt ? new Date(item.paidAt).toLocaleString() : "—"}</p></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={refreshStatus} disabled={refreshing}>{refreshing ? "Refreshing..." : "Refresh status"}</Button>
              {canRetry ? <Button asChild><Link href={`/user/appointments/${item.appointmentId}`}>Retry / open appointment</Link></Button> : null}
              <Button asChild variant="outline"><Link href={`/user/appointments/${item.appointmentId}`}>View appointment</Link></Button>
              <Button asChild><a href={`${API_BASE}/api/v1/payments/me/${item._id}/receipt`} target="_blank" rel="noreferrer">Download receipt</a></Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
