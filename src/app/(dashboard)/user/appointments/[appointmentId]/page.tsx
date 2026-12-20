"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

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

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Appointment>(`/api/v1/appointments/me/${appointmentId}`, {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) { setError(res.message || "Appointment not found"); return; }
      setItem(res.data);
    })();
    return () => { active = false; };
  }, [appointmentId, router]);

  async function cancel() {
    if (!item) return;
    const token = getToken(); if (!token) return;
    setBusy(true);
    const res = await apiFetch<Appointment>(`/api/v1/appointments/me/${item._id}/cancel`, { method: "PATCH", body: JSON.stringify({}) }, token);
    setBusy(false);
    if (!res.success || !res.data) { toast.error(res.message || "Unable to cancel appointment"); return; }
    setItem(res.data); toast.success("Appointment cancelled");
  }

  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Appointment details</h1>
          <p className="text-sm text-muted-foreground">Review booking details and status.</p>
        </div>
        <Link className="text-sm text-primary underline" href="/user/appointments">Back to appointments</Link>
      </div>

      {loading ? <p>Loading appointment...</p> : error ? <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card> : !item ? <Card><CardContent className="p-6 text-sm text-muted-foreground">Appointment not found.</CardContent></Card> : (
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>{item.appointmentRef}</CardTitle>
              <CardDescription>{item.date} � {item.startTime} - {item.endTime} � {item.mode}</CardDescription>
            </div>
            <StatusBadge status={item.status} />
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><span className="text-muted-foreground">Payment status:</span> <span className="font-medium">{item.paymentStatus}</span></div>
              <div><span className="text-muted-foreground">Consultation fee:</span> <span className="font-medium">BDT {item.consultationFee}</span></div>
              <div><span className="text-muted-foreground">Doctor ID:</span> <span className="font-mono text-xs">{String(item.doctorId ?? "-")}</span></div>
              <div><span className="text-muted-foreground">Slot ID:</span> <span className="font-mono text-xs">{String(item.slotId ?? "-")}</span></div>
            </div>
            {item.symptoms ? <div><div className="text-muted-foreground">Symptoms</div><p>{item.symptoms}</p></div> : null}
            {item.medicalHistoryNote ? <div><div className="text-muted-foreground">Medical history note</div><p>{item.medicalHistoryNote}</p></div> : null}
            {item.cancelReason ? <div><div className="text-muted-foreground">Cancel reason</div><p>{item.cancelReason}</p></div> : null}
            <div className="flex gap-2">
              {item.status === "PENDING_PAYMENT" ? <Button variant="outline" onClick={() => void cancel()} disabled={busy}>{busy ? "Cancelling..." : "Cancel appointment"}</Button> : <p className="text-muted-foreground">This appointment cannot be cancelled in its current status.</p>}
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
