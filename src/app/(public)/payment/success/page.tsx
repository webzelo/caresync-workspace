"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2Icon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import type { PaymentStatusResponse } from "@/lib/payments/types";

export default function PaymentSuccessPage() {
  const params = useSearchParams();
  const paymentId = params.get("paymentId");
  const transactionId = params.get("transactionId");
  const appointmentId = params.get("appointmentId");
  const token = typeof window !== "undefined" ? getToken() : null;
  const canVerify = Boolean(paymentId && token);
  const [state, setState] = useState<{ loading: boolean; message: string; status?: PaymentStatusResponse }>(
    { loading: canVerify, message: canVerify ? "Confirming your payment status..." : (paymentId ? "Sign in to view verified payment status." : "Payment callback received. Sign in to view your payment record.") },
  );

  useEffect(() => {
    let active = true;
    if (!paymentId || !token) return;
    (async () => {
      const res = await apiFetch<PaymentStatusResponse>(`/api/v1/payments/me/${paymentId}/status`, {}, token);
      if (!active) return;
      if (!res.success || !res.data) {
        setState({ loading: false, message: res.message || "Could not verify payment status yet." });
        return;
      }
      setState({ loading: false, message: "Payment status loaded.", status: res.data });
    })();
    return () => { active = false; };
  }, [paymentId, token]);

  const paid = state.status?.payment.status === "PAID";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Card className="shadow-card">
        <CardHeader>
          <div className="mb-2 inline-flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            {state.loading ? <Loader2Icon className="size-6 animate-spin" /> : <CheckCircle2Icon className="size-6" />}
          </div>
          <CardTitle>Payment {paid ? "confirmed" : "received"}</CardTitle>
          <CardDescription>
            {paid
              ? "Your payment was verified on the server and the appointment is confirmed."
              : "We received the gateway callback. Final confirmation is based on server-side SSLCommerz validation."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="rounded-lg border p-4">
            <p><span className="text-muted-foreground">Transaction ID:</span> {state.status?.payment.transactionId ?? transactionId ?? "Pending/unknown"}</p>
            <p><span className="text-muted-foreground">Appointment ID:</span> {state.status?.appointment?._id ?? appointmentId ?? "Unknown"}</p>
            <p><span className="text-muted-foreground">Payment status:</span> {state.status?.payment.status ?? "Checking..."}</p>
            <p><span className="text-muted-foreground">Appointment status:</span> {state.status?.appointment?.status ?? "Checking..."}</p>
            {!state.loading && !state.status ? <p className="mt-2 text-muted-foreground">{state.message}</p> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {appointmentId ? <Button asChild><Link href={`/user/appointments/${appointmentId}`}>View appointment</Link></Button> : <Button asChild><Link href="/user/appointments">My appointments</Link></Button>}
            <Button asChild variant="outline"><Link href="/user/payments">Payment history</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
