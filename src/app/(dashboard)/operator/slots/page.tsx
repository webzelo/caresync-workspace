"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Slot = { _id: string; date: string; startTime: string; endTime: string; consultationFee: number; mode: "ONLINE"|"IN_PERSON"; status: string };
const empty = { date: "", startTime: "", endTime: "", consultationFee: 0, mode: "ONLINE" as "ONLINE"|"IN_PERSON" };

export default function OperatorSlotsPage() {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) { router.replace("/login"); return; }
    (async () => {
      const res = await apiFetch<Slot[]>("/api/v1/operator/slots", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success) { toast.error(res.message || "Failed to load slots"); return; }
      setSlots(Array.isArray(res.data) ? res.data : []);
    })();
    return () => { active = false; };
  }, [router, refresh]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken(); if (!token) return;
    setSaving(true);
    const res = await apiFetch<Slot>("/api/v1/operator/slots", { method: "POST", body: JSON.stringify({ ...form, consultationFee: Number(form.consultationFee) }) }, token);
    setSaving(false);
    if (!res.success) { toast.error(res.message || "Could not create slot"); return; }
    toast.success("Slot created");
    setForm(empty);
    setRefresh((n) => n + 1);
  }

  async function remove(slotId: string) {
    const token = getToken(); if (!token) return;
    const res = await apiFetch<{id:string}>(`/api/v1/operator/slots/${slotId}`, { method: "DELETE" }, token);
    if (!res.success) { toast.error(res.message || "Could not remove slot"); return; }
    toast.success("Slot removed"); setRefresh((n) => n + 1);
  }

  async function edit(slot: Slot) {
    const token = getToken(); if (!token) return;
    const fee = window.prompt("New consultation fee (BDT)", String(slot.consultationFee));
    if (fee === null) return;
    const res = await apiFetch<Slot>(`/api/v1/operator/slots/${slot._id}`, { method: "PATCH", body: JSON.stringify({ consultationFee: Number(fee) }) }, token);
    if (!res.success) { toast.error(res.message || "Could not update slot"); return; }
    toast.success("Slot updated"); setRefresh((n) => n + 1);
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Manage consultation slots</h1>
        <p className="text-sm text-muted-foreground">Create and manage your availability. Doctor identity is taken from your session.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Create slot</CardTitle><CardDescription>Only future, non-overlapping slots are accepted.</CardDescription></CardHeader>
        <CardContent>
          <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" onSubmit={create}>
            <label className="space-y-1 text-sm"><span>Date</span><Input type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} required /></label>
            <label className="space-y-1 text-sm"><span>Start</span><Input type="time" value={form.startTime} onChange={(e)=>setForm({...form,startTime:e.target.value})} required /></label>
            <label className="space-y-1 text-sm"><span>End</span><Input type="time" value={form.endTime} onChange={(e)=>setForm({...form,endTime:e.target.value})} required /></label>
            <label className="space-y-1 text-sm"><span>Fee (BDT)</span><Input type="number" min={0} value={form.consultationFee} onChange={(e)=>setForm({...form,consultationFee:Number(e.target.value)})} required /></label>
            <label className="space-y-1 text-sm"><span>Mode</span>
              <select className="h-10 w-full rounded-md border bg-background px-3" value={form.mode} onChange={(e)=>setForm({...form,mode:e.target.value as "ONLINE"|"IN_PERSON"})}>
                <option value="ONLINE">Online</option>
                <option value="IN_PERSON">In-person</option>
              </select>
            </label>
            <div className="sm:col-span-2 lg:col-span-5"><Button type="submit" disabled={saving}>{saving?"Creating...":"Create slot"}</Button></div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Upcoming / all slots</CardTitle><CardDescription>{slots.length} slots</CardDescription></CardHeader>
        <CardContent className="space-y-2">
          {loading ? <p>Loading...</p> : slots.length === 0 ? <p className="text-sm text-muted-foreground">No slots yet.</p> : slots.map((s) => (
            <div key={s._id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3 text-sm">
              <div>
                <div className="font-medium">{s.date} � {s.startTime}-{s.endTime}</div>
                <div className="text-muted-foreground">{s.mode} � BDT {s.consultationFee} � <span className="font-medium text-foreground">{s.status}</span></div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => void edit(s)} disabled={s.status !== "AVAILABLE"}>Edit fee</Button>
                <Button size="sm" variant="destructive" onClick={() => void remove(s._id)} disabled={s.status !== "AVAILABLE"}>Remove</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
