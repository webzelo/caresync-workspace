"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Slot = { _id: string; date: string; startTime: string; endTime: string; consultationFee: number; mode: "ONLINE"|"IN_PERSON"; status: string };

export default function DoctorBookPage() {
  const params = useParams<{ doctorId: string }>();
  const doctorId = params.doctorId;
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [date, setDate] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const q = date ? `?date=${encodeURIComponent(date)}` : "";
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/doctors/${doctorId}/slots${q}`, { cache: "no-store" });
      const body = await res.json().catch(() => null) as { success?: boolean; data?: Slot[]; message?: string } | null;
      if (!active) return;
      setLoading(false);
      if (!res.ok || !body?.success) { toast.error(body?.message ?? "Failed to load slots"); setSlots([]); return; }
      setSlots(Array.isArray(body.data) ? body.data : []);
    })();
    return () => { active = false; };
  }, [date, doctorId]);

  async function book(slotId: string) {
    const token = getToken();
    if (!token) { toast.error("Please sign in as a patient to book."); router.push("/login"); return; }
    setBookingId(slotId);
    const res = await apiFetch<{ _id: string; appointmentRef: string; status: string }>(`/api/v1/appointments`, {
      method: "POST",
      body: JSON.stringify({ slotId }),
    }, token);
    setBookingId(null);
    if (!res.success) { toast.error(res.message || "Booking failed"); return; }
    toast.success(`Appointment requested (${res.data?.appointmentRef ?? "pending"})`);
    router.push("/user/appointments");
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Available consultation slots</h1>
        <p className="text-sm text-muted-foreground">Select an available slot to submit an appointment request. Payment is handled in a later step.</p>
      </div>

      <div className="flex items-end gap-3">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Filter by date</span>
          <input className="h-10 rounded-md border bg-background px-3" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {date ? <Button variant="outline" onClick={() => setDate("")}>Clear</Button> : null}
      </div>

      {loading ? <p>Loading slots...</p> : slots.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No available slots for this doctor{date ? " on the selected date" : ""}.</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {slots.map((s) => (
            <Card key={s._id}>
              <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base">{s.date} � {s.startTime} - {s.endTime}</CardTitle>
                  <CardDescription>{s.mode === "ONLINE" ? "Online" : "In-person"} � BDT {s.consultationFee}</CardDescription>
                </div>
                <Button onClick={() => void book(s._id)} disabled={bookingId === s._id}>
                  {bookingId === s._id ? "Booking..." : "Book slot"}
                </Button>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
