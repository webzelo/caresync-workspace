"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Appt = { _id: string; status: string; date: string; startTime: string; appointmentRef: string };
type Payment = { _id: string; status: string; amount: number; currency: string };

export default function PatientOverviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appts, setAppts] = useState<Appt[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const [a, p] = await Promise.all([
        apiFetch<Appt[]>("/api/v1/appointments/me", {}, token),
        apiFetch<Payment[]>("/api/v1/payments/me", {}, token),
      ]);
      if (!active) return;
      setLoading(false);
      if (!a.success) { setError(a.message); toast.error(a.message); return; }
      if (!p.success) { /* payments may be empty if none */ setPayments([]); }
      setAppts(Array.isArray(a.data) ? a.data : []);
      setPayments(Array.isArray(p.data) ? p.data : []);
    })();
    return () => { active = false; };
  }, [router]);

  const upcoming = appts.filter((x) => ["PENDING_PAYMENT", "CONFIRMED", "IN_PROGRESS"].includes(x.status));
  const completed = appts.filter((x) => x.status === "COMPLETED");
  const cancelled = appts.filter((x) => x.status === "CANCELLED");
  const paidTotal = payments.filter((x) => x.status === "PAID").reduce((s, x) => s + (x.amount || 0), 0);

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-muted-foreground">Your CareSync activity at a glance.</p>
      </div>

      {loading ? <p>Loading dashboard...</p> : error ? <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat title="Upcoming" value={upcoming.length} hint="Pending/confirmed/in progress" />
            <Stat title="Completed" value={completed.length} hint="Finished consultations" />
            <Stat title="Cancelled" value={cancelled.length} hint="Cancelled appointments" />
            <Stat title="Paid total" value={`BDT ${paidTotal}`} hint="Successful payments" />
          </div>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div><CardTitle>Upcoming appointments</CardTitle><CardDescription>Most recent upcoming records.</CardDescription></div>
              <Link className="text-sm text-primary underline" href="/user/appointments">View all</Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {upcoming.length === 0 ? <p className="text-sm text-muted-foreground">No upcoming appointments.</p> : upcoming.slice(0, 5).map((a) => (
                <Link key={a._id} href={`/user/appointments/${a._id}`} className="flex items-center justify-between rounded-md border p-3 text-sm hover:bg-muted/40">
                  <div><div className="font-medium">{a.appointmentRef}</div><div className="text-muted-foreground">{a.date} · {a.startTime}</div></div>
                  <span className="text-xs font-medium">{a.status}</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}

function Stat({ title, value, hint }: { title: string; value: string | number; hint: string }) {
  return (
    <Card><CardHeader className="pb-2"><CardDescription>{title}</CardDescription><CardTitle className="text-2xl">{value}</CardTitle></CardHeader><CardContent><p className="text-xs text-muted-foreground">{hint}</p></CardContent></Card>
  );
}
