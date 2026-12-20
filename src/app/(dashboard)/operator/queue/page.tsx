"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import type { AppointmentStatus, OperatorAppointment } from "@/lib/operator/types";

const QUEUE_FILTERS: Array<{ key: string; label: string; statuses: AppointmentStatus[] }> = [
  { key: "active", label: "Active", statuses: ["PENDING_PAYMENT", "CONFIRMED", "IN_PROGRESS"] },
  { key: "completed", label: "Completed", statuses: ["COMPLETED"] },
  { key: "cancelled", label: "Cancelled", statuses: ["CANCELLED"] },
  { key: "all", label: "All", statuses: [] },
];

export default function OperatorQueuePage() {
  const router = useRouter();
  const [items, setItems] = useState<OperatorAppointment[]>([]);
  const [filter, setFilter] = useState("active");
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
    const res = await apiFetch<OperatorAppointment[]>("/api/v1/operator/queue", {}, token);
    setLoading(false);
    if (!res.success || !Array.isArray(res.data)) {
      setError(res.message || "Failed to load patient queue");
      toast.error(res.message || "Failed to load patient queue");
      return;
    }
    setItems(res.data);
  }, [router]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load, refresh]);

  const active = QUEUE_FILTERS.find((item) => item.key === filter) ?? QUEUE_FILTERS[0];
  const visible = active.statuses.length > 0
    ? items.filter((item) => active.statuses.includes(item.status))
    : items;

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Patient queue</h1>
          <p className="text-sm text-muted-foreground">Review patient information and consultation progress.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setRefresh((n) => n + 1)}>Refresh</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUEUE_FILTERS.map((item) => (
          <Button
            key={item.key}
            size="sm"
            variant={filter === item.key ? "default" : "outline"}
            onClick={() => setFilter(item.key)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading patient queue...</p>
      ) : error ? (
        <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card>
      ) : visible.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No patients in this view.</CardContent></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((item) => (
            <Card key={item._id}>
              <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base">{item.patientName}</CardTitle>
                  <CardDescription>{item.patientEmail} · {item.date} · {item.startTime}-{item.endTime}</CardDescription>
                </div>
                <StatusBadge status={item.status} />
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                  <span>Ref: {item.appointmentRef}</span>
                  <span>Attendance: {item.attendanceStatus}</span>
                  <span>Mode: {item.mode}</span>
                </div>
                {item.symptoms ? <p><span className="font-medium">Symptoms:</span> {item.symptoms}</p> : null}
                <Button asChild size="sm"><Link href={`/operator/appointments/${item._id}`}>Open patient record</Link></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
