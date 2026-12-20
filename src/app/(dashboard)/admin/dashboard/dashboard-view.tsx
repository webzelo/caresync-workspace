"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { formatMoney } from "@/lib/admin/helpers";
import type { AdminOverview } from "@/lib/admin/types";

export default function AdminOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminOverview | null>(null);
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
      const res = await apiFetch<AdminOverview>("/api/v1/admin/overview", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) {
        setError(res.message || "Failed to load admin overview");
        toast.error(res.message || "Failed to load admin overview");
        return;
      }
      setData(res.data);
    })();
    return () => { active = false; };
  }, [router]);

  const maxRevenue = Math.max(1, ...(data?.revenueByMonth.map((item) => item.revenue) ?? [1]));
  const maxSpecialty = Math.max(1, ...(data?.topSpecialties.map((item) => item.doctors) ?? [1]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Platform overview</h1>
          <p className="text-sm text-muted-foreground">Live CareSync metrics from application data.</p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/doctors">Review doctors</Link>
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading overview...</p>
      ) : error ? (
        <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card>
      ) : !data ? null : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat title="Total users" value={data.users.total} hint={`${data.users.active} active`} />
            <Stat title="Verified doctors" value={data.doctors.verified} hint={`${data.doctors.pending} pending review`} />
            <Stat title="Active appointments" value={data.appointments.active} hint={`${data.appointments.completed} completed`} />
            <Stat
              title="Platform revenue"
              value={formatMoney(data.revenue.totalRevenue, data.revenue.currency)}
              hint={`${data.revenue.paidCount} paid transactions`}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>User mix</CardTitle>
                <CardDescription>Registered accounts by role.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Metric label="Patients" value={data.users.patients} total={data.users.total} />
                <Metric label="Doctors / operators" value={data.users.operators} total={data.users.total} />
                <Metric label="Admins" value={data.users.admins} total={data.users.total} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Appointment health</CardTitle>
                <CardDescription>Platform-wide booking status.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Metric label="Total" value={data.appointments.total} total={data.appointments.total} />
                <Metric label="Active" value={data.appointments.active} total={data.appointments.total} />
                <Metric label="Cancelled" value={data.appointments.cancelled} total={data.appointments.total} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top specialties</CardTitle>
                <CardDescription>Approved doctors by specialty.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {data.topSpecialties.length === 0 ? (
                  <p className="text-muted-foreground">No specialties recorded yet.</p>
                ) : data.topSpecialties.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between">
                      <span>{item.name}</span>
                      <span className="font-medium">{item.doctors}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.round((item.doctors / maxSpecialty) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Monthly revenue</CardTitle>
              <CardDescription>Verified SSLCommerz payments aggregated by month.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.revenueByMonth.length === 0 ? (
                <p className="text-sm text-muted-foreground">No paid transactions yet.</p>
              ) : data.revenueByMonth.map((item) => (
                <div key={`${item.year}-${item.month}`} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>
                      {new Date(Date.UTC(item.year, item.month - 1, 1)).toLocaleString("en-US", {
                        month: "long", year: "numeric", timeZone: "UTC",
                      })}
                    </span>
                    <span className="font-medium">
                      {formatMoney(item.revenue, data.revenue.currency)} · {item.payments} payments
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${Math.round((item.revenue / maxRevenue) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function Stat({ title, value, hint }: { title: string; value: number | string; hint: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl">{value}</CardTitle>
      </CardHeader>
      <CardContent><p className="text-xs text-muted-foreground">{hint}</p></CardContent>
    </Card>
  );
}

function Metric({ label, value, total }: { label: string; value: number; total: number }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <div className="flex items-center gap-3">
        <div className="h-2 w-24 rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
        <span className="w-8 text-right font-medium">{value}</span>
      </div>
    </div>
  );
}
