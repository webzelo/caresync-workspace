"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { money, statusLabel } from "@/lib/operator/helpers";
import type { OperatorAnalytics } from "@/lib/operator/types";

export default function OperatorAnalyticsPage() {
  const router = useRouter();
  const [data, setData] = useState<OperatorAnalytics | null>(null);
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
      const res = await apiFetch<OperatorAnalytics>("/api/v1/operator/analytics", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) {
        setError(res.message || "Failed to load analytics");
        toast.error(res.message || "Failed to load analytics");
        return;
      }
      setData(res.data);
    })();
    return () => { active = false; };
  }, [router]);

  const maxRevenue = Math.max(1, ...(data?.revenueByMonth.map((item) => item.revenue) ?? [1]));

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Earnings & appointment statistics</h1>
        <p className="text-sm text-muted-foreground">Aggregated from your own payments and appointments.</p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading analytics...</p>
      ) : error ? (
        <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card>
      ) : !data ? null : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat title="Total revenue" value={money(data.totals.totalRevenue, data.totals.currency)} hint={`${data.totals.paidCount} paid transactions`} />
            <Stat title="Appointments" value={String(data.totals.totalAppointments)} hint="All time" />
            <Stat title="Completed" value={String(data.totals.completedAppointments)} hint="Consultations finished" />
            <Stat title="Cancelled" value={String(data.totals.cancelledAppointments)} hint="Appointments cancelled" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Monthly revenue</CardTitle><CardDescription>Paid SSLCommerz transactions by month.</CardDescription></CardHeader>
              <CardContent className="space-y-3">
                {data.revenueByMonth.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No paid transactions yet.</p>
                ) : data.revenueByMonth.map((item) => (
                  <div key={`${item.year}-${item.month}`} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{new Date(Date.UTC(item.year, item.month - 1, 1)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</span>
                      <span className="font-medium">{money(item.revenue, data.totals.currency)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((item.revenue / maxRevenue) * 100)}%` }} />
                    </div>
                    <p className="text-xs text-muted-foreground">{item.payments} payments</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Appointment breakdown</CardTitle><CardDescription>Counts by lifecycle status.</CardDescription></CardHeader>
              <CardContent className="space-y-2 text-sm">
                {data.appointmentStats.length === 0 ? (
                  <p className="text-muted-foreground">No appointments recorded.</p>
                ) : data.appointmentStats.map((item) => (
                  <div key={item.status} className="flex items-center justify-between rounded-md border p-3">
                    <span>{statusLabel(item.status)}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </main>
  );
}

function Stat({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <Card>
      <CardHeader className="pb-2"><CardDescription>{title}</CardDescription><CardTitle className="text-xl">{value}</CardTitle></CardHeader>
      <CardContent><p className="text-xs text-muted-foreground">{hint}</p></CardContent>
    </Card>
  );
}
