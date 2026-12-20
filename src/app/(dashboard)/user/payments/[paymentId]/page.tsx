"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch, API_BASE } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Payment = { _id:string; transactionId:string; appointmentId:string; amount:number; currency:string; status:string; gateway:string; createdAt?:string; paidAt?:string; failedAt?:string; cancelledAt?:string; gatewaySessionKey?:string };

export default function PaymentDetailPage() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const router = useRouter();
  const [item, setItem] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Payment>(`/api/v1/payments/me/${paymentId}`, {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) { setError(res.message || "Payment not found"); return; }
      setItem(res.data);
    })();
    return () => { active = false; };
  }, [paymentId, router]);

  async function downloadReceipt() {
    if (!item) return;
    const token = getToken(); if (!token) return;
    const res = await fetch(`${API_BASE}/api/v1/payments/me/${item._id}/receipt`, { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) { toast.error("Could not download receipt"); return; }
    const blob = await res.blob(); const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `caresync-receipt-${item.transactionId}.html`; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Payment details</h1><p className="text-sm text-muted-foreground">Transaction record for your appointment.</p></div>
        <Link className="text-sm text-primary underline" href="/user/payments">Back to payments</Link>
      </div>
      {loading ? <p>Loading payment...</p> : error ? <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card> : !item ? null : (
        <Card>
          <CardHeader><CardTitle>{item.transactionId}</CardTitle><CardDescription>{item.gateway} � {item.status}</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Amount" value={`${item.amount} ${item.currency}`} />
            <Row label="Appointment ID" value={String(item.appointmentId)} mono />
            <Row label="Created" value={item.createdAt ? new Date(item.createdAt).toLocaleString() : "-"} />
            <Row label="Paid at" value={item.paidAt ? new Date(item.paidAt).toLocaleString() : "-"} />
            <Row label="Failed at" value={item.failedAt ? new Date(item.failedAt).toLocaleString() : "-"} />
            <Row label="Cancelled at" value={item.cancelledAt ? new Date(item.cancelledAt).toLocaleString() : "-"} />
            <div className="pt-2"><Button variant="outline" onClick={() => void downloadReceipt()}>Download receipt</Button></div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return <div className="flex gap-3"><span className="w-40 text-muted-foreground">{label}</span><span className={mono ? "font-mono text-xs break-all" : "font-medium"}>{value}</span></div>;
}
