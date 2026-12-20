"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { money } from "@/lib/operator/helpers";
import type { AppointmentStatus, OperatorAppointment } from "@/lib/operator/types";

const STATUS_OPTIONS: Array<AppointmentStatus | ""> = [
  "",
  "PENDING_PAYMENT",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

export default function OperatorSchedulePage() {
  const router = useRouter();
  const [items, setItems] = useState<OperatorAppointment[]>([]);
  const [date, setDate] = useState("");
  const [status, setStatus] = useState<AppointmentStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  const load = useCallback(async () => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoading(true);
    setError(null);
    const query = new URLSearchParams();
    if (date) query.set("date", date);
    if (status) query.set("status", status);
    const queryString = query.toString();
    const suffix = queryString ? `?${queryString}` : "";
    const res = await apiFetch<OperatorAppointment[]>(`/api/v1/operator/schedule${suffix}`, {}, token);
    setLoading(false);
    if (!res.success || !Array.isArray(res.data)) {
      setError(res.message || "Failed to load schedule");
      toast.error(res.message || "Failed to load schedule");
      return;
    }
    setItems(res.data);
  }, [date, router, status]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load, refresh]);

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Appointment schedule</h1>
        <p className="text-sm text-muted-foreground">Filter your booked slots by date and status.</p>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 pt-6">
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">Date</span>
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">Status</span>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={status}
              onChange={(event) => setStatus(event.target.value as AppointmentStatus | "")}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option || "all"} value={option}>{option ? option.replaceAll("_", " ") : "All statuses"}</option>
              ))}
            </select>
          </label>
          <Button onClick={() => void load()}>Apply filters</Button>
          <Button variant="outline" onClick={() => { setDate(""); setStatus(""); setRefresh((n) => n + 1); }}>Clear</Button>
          <Button variant="ghost" onClick={() => setRefresh((n) => n + 1)}>Refresh</Button>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading schedule...</p>
      ) : error ? (
        <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card>
      ) : items.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No appointments match these filters.</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <Card key={item._id}>
              <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base">
                    <Link className="hover:underline" href={`/operator/appointments/${item._id}`}>{item.appointmentRef}</Link>
                  </CardTitle>
                  <CardDescription>{item.patientName} · {item.date} · {item.startTime}-{item.endTime}</CardDescription>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={item.status} />
                  <span className="text-xs text-muted-foreground">Attendance: {item.attendanceStatus}</span>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">{item.mode} · {money(item.consultationFee)}</span>
                <Button asChild size="sm" variant="outline"><Link href={`/operator/appointments/${item._id}`}>Open consultation</Link></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
