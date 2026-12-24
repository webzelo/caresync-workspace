"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDaysIcon, Clock3Icon, ShieldCheckIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Slot = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  mode: "ONLINE" | "IN_PERSON";
  status: string;
};

type LoadState = "loading" | "ready" | "error";

function modeLabel(mode: Slot["mode"]): string {
  return mode === "ONLINE" ? "Online" : "In-person";
}

function formatDateLabel(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

function groupDates(slots: Slot[]): string[] {
  return Array.from(new Set(slots.map((s) => s.date))).sort();
}

export function DoctorBookingPanel({ doctorId, doctorName }: { doctorId: string; doctorName: string }) {
  const router = useRouter();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [nextSlots, setNextSlots] = useState<Slot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [nextLoadState, setNextLoadState] = useState<LoadState>("loading");
  const [booking, setBooking] = useState(false);
  const [patientPhone, setPatientPhone] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [medicalHistoryNote, setMedicalHistoryNote] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadState("loading");
      const qs = new URLSearchParams({ date, available: "true" });
      const res = await apiFetch<Slot[]>(`/api/v1/slots/doctor/${doctorId}?${qs.toString()}`);
      if (!active) return;
      if (!res.success) {
        setSlots([]);
        setSelectedSlotId("");
        setLoadState("error");
        return;
      }
      const next = Array.isArray(res.data) ? res.data : [];
      setSlots(next);
      setSelectedSlotId((prev) => (next.some((s) => s._id === prev) ? prev : next[0]?._id ?? ""));
      setLoadState("ready");
    }
    void load();
    return () => {
      active = false;
    };
  }, [doctorId, date]);

  useEffect(() => {
    let active = true;
    async function loadNext() {
      setNextLoadState("loading");
      const res = await apiFetch<Slot[]>(`/api/v1/slots/doctor/${doctorId}?available=true`);
      if (!active) return;
      if (!res.success) {
        setNextSlots([]);
        setNextLoadState("error");
        return;
      }
      setNextSlots(Array.isArray(res.data) ? res.data : []);
      setNextLoadState("ready");
    }
    void loadNext();
    return () => {
      active = false;
    };
  }, [doctorId]);

  const selectedSlot = useMemo(() => slots.find((s) => s._id === selectedSlotId) ?? null, [slots, selectedSlotId]);
  const upcomingDates = useMemo(() => groupDates(nextSlots).slice(0, 6), [nextSlots]);

  async function onBook() {
    const token = getToken();
    if (!token) {
      toast.error("Please sign in as a patient to book this slot.");
      router.push(`/login?next=/doctors/${doctorId}`);
      return;
    }
    if (!selectedSlotId) {
      toast.error("Select an available slot first.");
      return;
    }
    if (!patientPhone.trim()) {
      toast.error("Phone number is required.");
      return;
    }
    if (symptoms.trim().length < 5) {
      toast.error("Please describe your symptoms or reason for visit (at least 5 characters).");
      return;
    }

    setBooking(true);
    try {
      const bookRes = await apiFetch<{ _id: string }>(
        "/api/v1/appointments",
        {
          method: "POST",
          body: JSON.stringify({
            slotId: selectedSlotId,
            patientPhone: patientPhone.trim(),
            symptoms: symptoms.trim(),
            medicalHistoryNote: medicalHistoryNote.trim() || undefined,
          }),
        },
        token,
      );
      if (!bookRes.success || !bookRes.data?._id) {
        toast.error(bookRes.message || "Could not book this slot.");
        // Refresh slots because the selected one may have been taken.
        setNextLoadState("loading");
        const [dateRes, allRes] = await Promise.all([
          apiFetch<Slot[]>(`/api/v1/slots/doctor/${doctorId}?date=${date}&available=true`),
          apiFetch<Slot[]>(`/api/v1/slots/doctor/${doctorId}?available=true`),
        ]);
        if (dateRes.success) {
          const next = Array.isArray(dateRes.data) ? dateRes.data : [];
          setSlots(next);
          setSelectedSlotId((prev) => (next.some((s) => s._id === prev) ? prev : next[0]?._id ?? ""));
          setLoadState("ready");
        }
        if (allRes.success) {
          setNextSlots(Array.isArray(allRes.data) ? allRes.data : []);
          setNextLoadState("ready");
        } else {
          setNextLoadState("error");
        }
        return;
      }

      const payRes = await apiFetch<{ gatewayUrl?: string | null; alreadyPaid?: boolean; payment?: { _id?: string } }>(
        "/api/v1/payments/initiate",
        { method: "POST", body: JSON.stringify({ appointmentId: bookRes.data._id }) },
        token,
      );
      if (!payRes.success) {
        toast.error(payRes.message || "Appointment created, but payment could not be started.");
        router.push(`/user/appointments/${bookRes.data._id}`);
        return;
      }
      if (payRes.data?.alreadyPaid) {
        toast.success("Appointment is already paid.");
        router.push(`/user/appointments/${bookRes.data._id}`);
        return;
      }
      if (payRes.data?.gatewayUrl) {
        window.location.href = payRes.data.gatewayUrl;
        return;
      }
      toast.success("Appointment created. Continue from your dashboard.");
      router.push(`/user/appointments/${bookRes.data._id}`);
    } finally {
      setBooking(false);
    }
  }

  return (
    <Card className="shadow-card border-primary/15">
      <CardHeader>
        <CardTitle className="font-display flex items-center gap-2 text-xl">
          <CalendarDaysIcon className="size-5 text-primary" />
          Book an appointment
        </CardTitle>
        <CardDescription>
          Select a real available slot for {doctorName}. Payment is confirmed only after server-side SSLCommerz validation.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Preferred date</span>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().slice(0, 10)} />
        </label>

        {nextLoadState === "ready" && upcomingDates.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Upcoming available dates</p>
            <div className="flex flex-wrap gap-2">
              {upcomingDates.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDate(d)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${d === date ? "border-primary bg-primary/10 text-primary" : "hover:bg-muted"}`}
                >
                  {formatDateLabel(d)}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="space-y-1.5">
          <span className="text-sm font-medium">Available slots</span>
          {loadState === "loading" ? (
            <div className="text-muted-foreground flex items-center gap-2 rounded-md border px-3 py-3 text-sm">
              <Clock3Icon className="size-4 animate-pulse" /> Loading available slots...
            </div>
          ) : loadState === "error" ? (
            <p className="text-sm text-destructive">Could not load slots. Please refresh and try again.</p>
          ) : slots.length === 0 ? (
            <div className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
              No available slots on this date. {upcomingDates.length > 0 ? "Pick an upcoming date above." : "This specialist has no upcoming published slots right now."}
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {slots.map((slot) => {
                const selected = slot._id === selectedSlotId;
                return (
                  <button
                    key={slot._id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot._id)}
                    className={`rounded-lg border p-3 text-left text-sm transition-colors ${selected ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "hover:bg-muted/40"}`}
                  >
                    <div className="font-medium">{slot.startTime} - {slot.endTime}</div>
                    <div className="text-muted-foreground mt-1 text-xs">{modeLabel(slot.mode)} · BDT {slot.consultationFee}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid gap-3">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Phone number <span className="text-destructive">*</span></span>
            <Input value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="tel" required />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Symptoms / reason for visit <span className="text-destructive">*</span></span>
            <textarea
              className="border-input bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Briefly describe your symptoms or reason for consultation"
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Medical history (optional)</span>
            <textarea
              className="border-input bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
              value={medicalHistoryNote}
              onChange={(e) => setMedicalHistoryNote(e.target.value)}
              placeholder="Allergies, current medicines, past conditions (optional)"
            />
          </label>
        </div>

        {selectedSlot ? (
          <div className="rounded-lg bg-muted/40 p-3 text-sm">
            <div className="font-medium">Selected slot</div>
            <div className="text-muted-foreground mt-1">
              {formatDateLabel(selectedSlot.date)} · {selectedSlot.startTime} - {selectedSlot.endTime} · {modeLabel(selectedSlot.mode)} · BDT {selectedSlot.consultationFee}
            </div>
          </div>
        ) : null}

        <Button className="w-full" onClick={() => void onBook()} disabled={booking || !selectedSlotId || loadState !== "ready"}>
          {booking ? "Starting secure payment..." : "Book & pay securely"}
        </Button>

        <div className="text-muted-foreground flex items-start gap-2 text-xs leading-5">
          <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            You will be redirected to SSLCommerz sandbox. The booking is only marked paid after server-side verification.{" "}
            <Link href="/#how-it-works" className="text-primary underline-offset-4 hover:underline">How booking works</Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
