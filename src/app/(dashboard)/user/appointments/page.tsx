"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Appointment = { _id: string; appointmentRef: string; date: string; startTime: string; endTime: string; mode: string; status: string; paymentStatus: string; consultationFee: number; };

const tabs: Array<{ key: string; label: string; statuses: string[] }> = [
  { key: "upcoming", label: "Upcoming", statuses: ["PENDING_PAYMENT","CONFIRMED","IN_PROGRESS"] },
  { key: "completed", label: "Completed", statuses: ["COMPLETED"] },
  { key: "cancelled", label: "Cancelled", statuses: ["CANCELLED"] },
  { key: "all", label: "All", statuses: [] },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string,string> = { PENDING_PAYMENT:"bg-amber-100 text-amber-800", CONFIRMED:"bg-blue-100 text-blue-800", IN_PROGRESS:"bg-violet-100 text-violet-800", COMPLETED:"bg-emerald-100 text-emerald-800", CANCELLED:"bg-rose-100 text-rose-800" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? "bg-muted text-foreground"}`}>{status.replaceAll("_"," ")}</span>;
}

export default function MyAppointmentsPage() {
  const router = useRouter();
  const search = useSearchParams();
  const tab = (search.get("tab") || "upcoming").toLowerCase();
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      setLoading(true); setError(null);
      const res = await apiFetch<Appointment[]>("/api/v1/appointments/me", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success) { setError(res.message || "Failed to load appointments"); toast.error(res.message); return; }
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

  const activeTab = tabs.find((t) => t.key === tab) ?? tabs[0];
  const filtered = activeTab.statuses.length ? items.filter((i) => activeTab.statuses.includes(i.status)) : items;

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">My appointments</h1>
        <p className="text-sm text-muted-foreground">Track appointment requests, status updates, and details.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.key} href={`/user/appointments?tab=${t.key}`} className={`rounded-md px-3 py-2 text-sm border ${activeTab.key===t.key ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"}`}>{t.label}</Link>
        ))}
        <Button variant="outline" size="sm" onClick={() => setRefresh((n) => n + 1)}>Refresh</Button>
      </div>

      {loading ? <p>Loading appointments...</p> : error ? <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card> : filtered.length === 0 ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No {activeTab.label.toLowerCase()} appointments.</CardContent></Card> : (
        <div className="grid gap-3">
          {filtered.map((a) => (
            <Card key={a._id}>
              <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base"><Link className="hover:underline" href={`/user/appointments/${a._id}`}>{a.appointmentRef}</Link></CardTitle>
                  <CardDescription>{a.date} � {a.startTime}-{a.endTime} � {a.mode} � BDT {a.consultationFee}</CardDescription>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={a.status} />
                  <span className="text-xs text-muted-foreground">Payment: {a.paymentStatus}</span>
                </div>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button asChild size="sm" variant="outline"><Link href={`/user/appointments/${a._id}`}>View details</Link></Button>
                {a.status === "PENDING_PAYMENT" ? <Button size="sm" variant="ghost" onClick={() => void cancel(a._id)}>Cancel</Button> : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
