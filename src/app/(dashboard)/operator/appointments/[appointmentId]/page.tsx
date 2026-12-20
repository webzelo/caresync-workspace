"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { API_BASE, apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { canRecordConsultation, formatDateTime, money, nextStatuses } from "@/lib/operator/helpers";
import type { AppointmentDetail, AppointmentStatus, AttendanceStatus } from "@/lib/operator/types";

type MedicationRow = { name: string; dosage: string; duration: string; instruction: string };
const emptyMedication: MedicationRow = { name: "", dosage: "", duration: "", instruction: "" };

export default function OperatorAppointmentDetailPage() {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const router = useRouter();
  const [detail, setDetail] = useState<AppointmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [prescription, setPrescription] = useState({
    diagnosis: "",
    advice: "",
    followUpDate: "",
    medications: [{ ...emptyMedication }],
  });

  const load = useCallback(async () => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    const res = await apiFetch<AppointmentDetail>(`/api/v1/operator/appointments/${appointmentId}`, {}, token);
    if (!res.success || !res.data) {
      setLoading(false);
      setError(res.message || "Appointment not found");
      toast.error(res.message || "Failed to load appointment");
      return;
    }
    setDetail(res.data);
    setError(null);
    setLoading(false);
    setNote(res.data.appointment.consultationNote ?? "");
    const latest = res.data.prescriptions[0];
    setPrescription({
      diagnosis: latest?.diagnosis ?? "",
      advice: latest?.advice ?? "",
      followUpDate: latest?.followUpDate ? latest.followUpDate.slice(0, 10) : "",
      medications: latest?.medications?.length
        ? latest.medications.map((med) => ({ ...med, instruction: med.instruction ?? "" }))
        : [{ ...emptyMedication }],
    });
  }, [appointmentId, router]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  async function send(path: string, method: "PATCH" | "PUT", body: unknown, successMessage: string, busyKey: string) {
    const token = getToken();
    if (!token) return;
    setBusy(busyKey);
    const res = await apiFetch(path, { method, body: JSON.stringify(body) }, token);
    setBusy(null);
    if (!res.success) {
      toast.error(res.message || "Request failed");
      return;
    }
    toast.success(successMessage);
    await load();
  }

  const appointment = detail?.appointment;

  async function changeStatus(status: AppointmentStatus) {
    if (!appointment) return;
    if (status === "CANCELLED" && !cancelReason.trim()) {
      toast.error("Provide a cancellation reason.");
      return;
    }
    await send(
      `/api/v1/operator/appointments/${appointment._id}/status`,
      "PATCH",
      { status, ...(status === "CANCELLED" ? { cancelReason: cancelReason.trim() } : {}) },
      `Appointment ${status.replaceAll("_", " ").toLowerCase()}`,
      `status-${status}`,
    );
  }

  async function markAttendance(status: AttendanceStatus) {
    if (!appointment) return;
    await send(
      `/api/v1/operator/appointments/${appointment._id}/attendance`,
      "PATCH",
      { attendanceStatus: status },
      "Attendance updated",
      "attendance",
    );
  }

  async function saveNote(event: FormEvent) {
    event.preventDefault();
    if (!appointment) return;
    await send(
      `/api/v1/operator/appointments/${appointment._id}/note`,
      "PATCH",
      { doctorNote: note },
      "Consultation note saved",
      "note",
    );
  }

  async function savePrescription(event: FormEvent) {
    event.preventDefault();
    if (!appointment) return;
    const medications = prescription.medications
      .filter((med) => med.name.trim() && med.dosage.trim() && med.duration.trim())
      .map((med) => ({
        name: med.name.trim(),
        dosage: med.dosage.trim(),
        duration: med.duration.trim(),
        ...(med.instruction.trim() ? { instruction: med.instruction.trim() } : {}),
      }));
    await send(
      `/api/v1/operator/appointments/${appointment._id}/prescription`,
      "PUT",
      {
        diagnosis: prescription.diagnosis.trim() || undefined,
        advice: prescription.advice.trim() || undefined,
        ...(prescription.followUpDate ? { followUpDate: prescription.followUpDate } : {}),
        medications,
      },
      "Prescription saved",
      "prescription",
    );
  }

  async function downloadDocument() {
    if (!appointment) return;
    const token = getToken();
    if (!token) return;
    const res = await fetch(`${API_BASE}/api/v1/operator/appointments/${appointment._id}/document`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      toast.error("Could not download consultation document");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `consultation-${appointment.appointmentRef}.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function updateMedication(index: number, field: keyof MedicationRow, value: string) {
    setPrescription((current) => ({
      ...current,
      medications: current.medications.map((med, i) => (i === index ? { ...med, [field]: value } : med)),
    }));
  }

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Consultation</h1>
          <p className="text-sm text-muted-foreground">Patient details, progress, notes, and prescription.</p>
        </div>
        <Link className="text-sm text-primary underline" href="/operator/queue">Back to queue</Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading appointment...</p>
      ) : error || !appointment ? (
        <Card><CardContent className="p-6 text-sm text-destructive">{error || "Appointment not found."}</CardContent></Card>
      ) : (
        <>
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
              <div>
                <CardTitle>{appointment.appointmentRef}</CardTitle>
                <CardDescription>{appointment.date} · {appointment.startTime}-{appointment.endTime} · {appointment.mode}</CardDescription>
              </div>
              <StatusBadge status={appointment.status} />
            </CardHeader>
            <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
              <Info label="Patient" value={`${appointment.patientName} (${appointment.patientEmail})`} />
              <Info label="Fee" value={money(appointment.consultationFee)} />
              <Info label="Payment" value={appointment.paymentStatus} />
              <Info label="Attendance" value={appointment.attendanceStatus} />
              <Info label="Symptoms" value={appointment.symptoms || "-"} />
              <Info label="Medical history note" value={appointment.medicalHistoryNote || "-"} />
              {appointment.cancelReason ? <Info label="Cancel reason" value={appointment.cancelReason} /> : null}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Appointment progress</CardTitle><CardDescription>Valid transitions only.</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {nextStatuses(appointment.status).length === 0 ? (
                    <p className="text-sm text-muted-foreground">This appointment is in a final state.</p>
                  ) : nextStatuses(appointment.status).map((next) => (
                    <Button
                      key={next}
                      size="sm"
                      variant={next === "CANCELLED" ? "destructive" : "default"}
                      disabled={busy !== null}
                      onClick={() => void changeStatus(next)}
                    >
                      {busy === `status-${next}` ? "Updating..." : `Mark ${next.replaceAll("_", " ").toLowerCase()}`}
                    </Button>
                  ))}
                </div>
                {nextStatuses(appointment.status).includes("CANCELLED") ? (
                  <Input
                    value={cancelReason}
                    onChange={(event) => setCancelReason(event.target.value)}
                    placeholder="Cancellation reason"
                    aria-label="Cancellation reason"
                  />
                ) : null}
                <div className="border-t pt-4">
                  <p className="mb-2 text-sm font-medium">Attendance</p>
                  <div className="flex flex-wrap gap-2">
                    {(["NOT_MARKED", "PRESENT", "ABSENT"] as AttendanceStatus[]).map((status) => (
                      <Button
                        key={status}
                        size="sm"
                        variant={appointment.attendanceStatus === status ? "default" : "outline"}
                        disabled={appointment.status === "COMPLETED" || appointment.status === "CANCELLED" || busy !== null}
                        onClick={() => void markAttendance(status)}
                      >
                        {status.replaceAll("_", " ")}
                      </Button>
                    ))}
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => void downloadDocument()}>
                  Download consultation document
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Consultation note</CardTitle><CardDescription>Available once the consultation is in progress.</CardDescription></CardHeader>
              <CardContent>
                <form className="space-y-3" onSubmit={(event) => void saveNote(event)}>
                  <textarea
                    className="min-h-32 w-full rounded-md border bg-background p-3 text-sm"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Clinical observations and guidance"
                    disabled={!canRecordConsultation(appointment.status)}
                  />
                  <Button type="submit" size="sm" disabled={!canRecordConsultation(appointment.status) || busy !== null}>
                    {busy === "note" ? "Saving..." : "Save note"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Prescription</CardTitle><CardDescription>Digital prescription stored with this appointment.</CardDescription></CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={(event) => void savePrescription(event)}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm"><span className="font-medium">Diagnosis</span><Input value={prescription.diagnosis} onChange={(event) => setPrescription({ ...prescription, diagnosis: event.target.value })} /></label>
                  <label className="space-y-1.5 text-sm"><span className="font-medium">Follow-up date</span><Input type="date" value={prescription.followUpDate} onChange={(event) => setPrescription({ ...prescription, followUpDate: event.target.value })} /></label>
                </div>
                <label className="block space-y-1.5 text-sm"><span className="font-medium">Advice</span><Input value={prescription.advice} onChange={(event) => setPrescription({ ...prescription, advice: event.target.value })} /></label>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">Medications</p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setPrescription({ ...prescription, medications: [...prescription.medications, { ...emptyMedication }] })}
                    >
                      Add medication
                    </Button>
                  </div>
                  {prescription.medications.map((med, index) => (
                    <div key={index} className="grid gap-2 sm:grid-cols-5">
                      <Input aria-label="Medicine name" placeholder="Medicine" value={med.name} onChange={(event) => updateMedication(index, "name", event.target.value)} />
                      <Input aria-label="Dosage" placeholder="Dosage" value={med.dosage} onChange={(event) => updateMedication(index, "dosage", event.target.value)} />
                      <Input aria-label="Duration" placeholder="Duration" value={med.duration} onChange={(event) => updateMedication(index, "duration", event.target.value)} />
                      <Input aria-label="Instruction" placeholder="Instruction" value={med.instruction} onChange={(event) => updateMedication(index, "instruction", event.target.value)} />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setPrescription({ ...prescription, medications: prescription.medications.filter((_, i) => i !== index) })}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>

                <Button type="submit" size="sm" disabled={!canRecordConsultation(appointment.status) || busy !== null}>
                  {busy === "prescription" ? "Saving..." : "Save prescription"}
                </Button>
                {!canRecordConsultation(appointment.status) ? (
                  <p className="text-xs text-muted-foreground">Move the appointment to in-progress or completed before documenting.</p>
                ) : null}
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Patient history with you</CardTitle><CardDescription>Previous appointments for this patient.</CardDescription></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {detail.previousAppointments.length === 0 ? (
                <p className="text-muted-foreground">No previous appointments.</p>
              ) : detail.previousAppointments.map((previous) => (
                <div key={previous._id} className="rounded-md border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link className="font-medium hover:underline" href={`/operator/appointments/${previous._id}`}>{previous.appointmentRef}</Link>
                    <StatusBadge status={previous.status} />
                  </div>
                  <p className="text-muted-foreground">{previous.date} · {previous.startTime} · {previous.symptoms || "No symptoms recorded"}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Prescription history</CardTitle><CardDescription>Issued prescriptions for this appointment.</CardDescription></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {detail.prescriptions.length === 0 ? (
                <p className="text-muted-foreground">No prescription issued yet.</p>
              ) : detail.prescriptions.map((item) => (
                <div key={item._id} className="rounded-md border p-3">
                  <div className="font-medium">{item.diagnosis || "Diagnosis not recorded"}</div>
                  <div className="text-muted-foreground">Issued {formatDateTime(item.issuedAt)}</div>
                  <div className="mt-1">{item.medications.map((med) => med.name).join(", ") || "No medications"}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-muted-foreground">{label}: </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
