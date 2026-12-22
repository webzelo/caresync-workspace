"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DownloadInvoiceButton } from "@/components/patient/download-invoice-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch, API_BASE } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Payment = { _id:string; transactionId:string; appointmentId:string; amount:number; currency:string; status:string; gateway:string; createdAt?:string; paidAt?:string };

export default function PaymentsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Payment[]>("/api/v1/payments/me", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success) { setError(res.message || "Failed to load payments"); toast.error(res.message); return; }
      setItems(Array.isArray(res.data) ? res.data : []);
    })();
    return () => { active = false; };
  }, [router]);

  function receiptUrl(id: string) {
    // open receipt endpoint (auth header not sent by window.open) - use token query fallback? no. Use fetch+blob.
    return `${API_BASE}/api/v1/payments/me/${id}/receipt`;
  }

  async function downloadReceipt(id: string, tx: string) {
    const token = getToken(); if (!token) return;
    const res = await fetch(receiptUrl(id), { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) { toast.error("Could not download receipt"); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `caresync-receipt-${tx}.html`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Payment history</h1>
        <p className="text-sm text-muted-foreground">View transactions and download receipts.</p>
      </div>
      {loading ? <p>Loading payments...</p> : error ? <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card> : items.length === 0 ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No payment records yet.</CardContent></Card> : (
        <div className="grid gap-3">
          {items.map((p) => (
            <Card key={p._id}>
              <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base"><Link className="hover:underline" href={`/user/payments/${p._id}`}>{p.transactionId}</Link></CardTitle>
                  <CardDescription>{p.gateway} � {p.status} � {p.createdAt ? new Date(p.createdAt).toLocaleString() : ""}</CardDescription>
                </div>
                <div className="text-sm font-medium">{p.amount} {p.currency}</div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline"><Link href={`/user/payments/${p._id}`}>Details</Link></Button>
                {p.status === "PAID" ? <DownloadInvoiceButton appointmentId={p.appointmentId} /> : null}
                <Button size="sm" variant="ghost" onClick={() => void downloadReceipt(p._id, p.transactionId)}>Download receipt</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
