"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Doctor = {
  _id: string;
  name: string;
  email: string;
  licenseNumber: string;
  licenseDocumentUrl: string;
  profileImageUrl?: string;
  location?: string;
  consultationFee?: number;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
  isVerifiedBadge: boolean;
  isActive: boolean;
  verificationNote?: string;
  departmentId?: { name?: string } | string;
  clinicId?: { name?: string } | string | null;
};

function nameOf(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  return String((value as { name?: unknown }).name ?? "");
}

export default function AdminDoctorsPage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [status, setStatus] = useState<string>("PENDING");
  const [loading, setLoading] = useState(true);

  async function load(nextStatus = status) {
    const token = getToken();
    if (!token) { router.replace("/login"); return; }
    setLoading(true);
    const q = nextStatus ? `?status=${encodeURIComponent(nextStatus)}` : "";
    const res = await apiFetch<Doctor[]>(`/api/v1/admin/doctors${q}`, {}, token);
    setLoading(false);
    if (!res.success) { toast.error(res.message || "Failed to load doctors"); return; }
    setDoctors(Array.isArray(res.data) ? res.data : []);
  }

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Doctor[]>("/api/v1/admin/doctors?status=PENDING", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success) { toast.error(res.message || "Failed to load doctors"); return; }
      setDoctors(Array.isArray(res.data) ? res.data : []);
    })();
    return () => { active = false; };
  }, [router]);

  async function verify(id: string, action: "APPROVE" | "REJECT") {
    const token = getToken(); if (!token) return;
    const note = window.prompt(action === "APPROVE" ? "Approval note (optional)" : "Reason for rejection (optional)") ?? undefined;
    const res = await apiFetch<Doctor>(`/api/v1/admin/doctors/${id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({ action, verificationNote: note || undefined, ...(action === "APPROVE" ? { isVerifiedBadge: true } : {}) }),
    }, token);
    if (!res.success) { toast.error(res.message || "Action failed"); return; }
    toast.success(res.message); void load();
  }

  async function toggleActive(id: string, isActive: boolean) {
    const token = getToken(); if (!token) return;
    const reason = !isActive ? (window.prompt("Suspension reason (optional)") ?? undefined) : undefined;
    const res = await apiFetch<Doctor>(`/api/v1/admin/doctors/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive, reason: reason || undefined }),
    }, token);
    if (!res.success) { toast.error(res.message || "Action failed"); return; }
    toast.success(res.message); void load();
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Doctor verification & management</h1>
          <p className="text-sm text-muted-foreground">Review credentials, approve/reject applications, and suspend/reactivate operator accounts.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm">Status</label>
          <select className="h-10 rounded-md border bg-background px-3 text-sm" value={status} onChange={(e) => { setStatus(e.target.value); void load(e.target.value); }}>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="">All</option>
          </select>
        </div>
      </div>

      {loading ? <p>Loading...</p> : doctors.length === 0 ? <p className="text-sm text-muted-foreground">No doctor applications found.</p> : (
        <div className="grid gap-4">
          {doctors.map((d) => (
            <Card key={d._id}>
              <CardHeader className="gap-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">{d.name}</CardTitle>
                    <CardDescription>{d.email} · {nameOf(d.departmentId) || "Department"} {nameOf(d.clinicId) ? `· ${nameOf(d.clinicId)}` : ""}</CardDescription>
                  </div>
                  <div className="text-xs text-muted-foreground text-right">
                    <div>Status: <span className="font-medium text-foreground">{d.verificationStatus}</span></div>
                    <div>Badge: {d.isVerifiedBadge ? "Yes" : "No"} · Active: {d.isActive ? "Yes" : "No"}</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <div><span className="text-muted-foreground">License:</span> {d.licenseNumber}</div>
                  <div><span className="text-muted-foreground">Location:</span> {d.location || "-"}</div>
                  <div><span className="text-muted-foreground">Fee:</span> {typeof d.consultationFee === "number" ? `BDT ${d.consultationFee}` : "-"}</div>
                  <div><a className="text-primary underline" href={d.licenseDocumentUrl} target="_blank" rel="noreferrer">View license/certificate</a></div>
                </div>
                {d.profileImageUrl ? <a className="text-primary underline" href={d.profileImageUrl} target="_blank" rel="noreferrer">View profile image</a> : null}
                {d.verificationNote ? <p><span className="text-muted-foreground">Note:</span> {d.verificationNote}</p> : null}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button size="sm" onClick={() => void verify(d._id, "APPROVE")}>Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => void verify(d._id, "REJECT")}>Reject</Button>
                  {d.isActive ? (
                    <Button size="sm" variant="destructive" onClick={() => void toggleActive(d._id, false)}>Suspend</Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => void toggleActive(d._id, true)}>Reactivate</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
