"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { money } from "@/lib/operator/helpers";
import type { OperatorDashboard } from "@/lib/operator/types";

export default function OperatorOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<OperatorDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    (async () => {
      const res = await apiFetch<OperatorDashboard>("/api/v1/operator/dashboard", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) {
        setError(res.message || "Failed to load dashboard");
        toast.error(res.message || "Failed to load dashboard");
        return;
      }
      setData(res.data);
    })();
    return () => { active = false; };
  }, [router]);

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Overview</h1>
          <p className="text-sm text-muted-foreground">Your practice at a glance.</p>
        </div>
        {data ? (
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
            Verification: {data.doctor.verificationStatus}
          </span>
        ) : null}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      ) : error ? (
        <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card>
      ) : !data ? null : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat title="Total appointments" value={data.counts.total} hint={`${data.counts.today} today`} />
            <Stat title="Awaiting consultation" value={data.counts.pending} hint="Pending and confirmed" />
            <Stat title="In progress" value={data.counts.inProgress} hint="Active consultations" />
            <Stat title="Completed" value={data.counts.completed} hint={`${data.counts.cancelled} cancelled`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2"><CardDescription>Earnings</CardDescription><CardTitle className="text-2xl">{money(data.revenue.totalRevenue)}</CardTitle></CardHeader>
              <CardContent><p className="text-xs text-muted-foreground">{data.revenue.paidCount} paid transactions</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardDescription>Patient feedback</CardDescription><CardTitle className="text-2xl">{data.feedback.averageRating ?? "—"}</CardTitle></CardHeader>
              <CardContent><p className="text-xs text-muted-foreground">{data.feedback.totalReviews} visible reviews</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardDescription>Quick actions</CardDescription><CardTitle className="text-base">Stay on top of your queue</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button asChild size="sm"><Link href="/operator/queue">Patient queue</Link></Button>
                <Button asChild size="sm" variant="outline"><Link href="/operator/slots">Manage slots</Link></Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Upcoming appointments</CardTitle>
                <CardDescription>Next patients in your schedule.</CardDescription>
              </div>
              <Link className="text-sm text-primary underline" href="/operator/schedule">View schedule</Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.upcoming.length === 0 ? (
                <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
              ) : data.upcoming.map((appointment) => (
                <Link
                  key={appointment._id}
                  href={`/operator/appointments/${appointment._id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3 text-sm hover:bg-muted/40"
                >
                  <div>
                    <div className="font-medium">{appointment.patientName}</div>
                    <div className="text-muted-foreground">{appointment.date} · {appointment.startTime}-{appointment.endTime} · {appointment.mode}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground">{money(appointment.consultationFee)}</span>
                    <StatusBadge status={appointment.status} />
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}

function Stat({ title, value, hint }: { title: string; value: number; hint: string }) {
  return (
    <Card>
      <CardHeader className="pb-2"><CardDescription>{title}</CardDescription><CardTitle className="text-2xl">{value}</CardTitle></CardHeader>
      <CardContent><p className="text-xs text-muted-foreground">{hint}</p></CardContent>
    </Card>
  );
}
