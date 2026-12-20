"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Appointment = { _id: string; appointmentRef: string; date: string; startTime: string; endTime: string; mode: string; status: string; paymentStatus: string; consultationFee: number; doctorId?: string };

export default function MyAppointmentsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Appointment[]>("/api/v1/appointments/me", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success) { toast.error(res.message || "Failed to load appointments"); return; }
      setItems(Array.isArray(res.data) ? res.data : []);
    })();
    return () => { active = false; };
  }, [router, refresh]);

  async function cancel(id: string) {
    const token = getToken(); if (!token) return;
    const res = await apiFetch<Appointment>(`/api/v1/appointments/me/${id}/cancel`, { method: "PATCH", body: JSON.stringify({}) }, token);
    if (!res.success) { toast.error(res.message || "Cancel failed"); return; }
    toast.success("Appointment cancelled"); setRefresh((n) => n + 1);
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">My appointments</h1>
        <p className="text-sm text-muted-foreground">Track your appointment requests and booking details.</p>
      </div>
      {loading ? <p>Loading...</p> : items.length === 0 ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No appointments yet.</CardContent></Card> : (
        <div className="grid gap-3">
          {items.map((a) => (
            <Card key={a._id}>
              <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base">{a.appointmentRef}</CardTitle>
                  <CardDescription>{a.date} � {a.startTime}-{a.endTime} � {a.mode} � BDT {a.consultationFee}</CardDescription>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <div>Status: <span className="font-medium text-foreground">{a.status}</span></div>
                  <div>Payment: <span className="font-medium text-foreground">{a.paymentStatus}</span></div>
                </div>
              </CardHeader>
              <CardContent>
                {a.status === "PENDING_PAYMENT" ? <Button size="sm" variant="outline" onClick={() => void cancel(a._id)}>Cancel request</Button> : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
