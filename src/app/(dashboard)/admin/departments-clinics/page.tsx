"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Department = { _id: string; name: string; slug: string; description?: string; icon?: string; isActive: boolean };
type Clinic = { _id: string; name: string; slug: string; description?: string; address: { line1: string; city: string; country: string; area?: string; postalCode?: string; line2?: string }; phone?: string; email?: string; websiteUrl?: string; isActive: boolean };

export default function AdminDepartmentsClinicsPage() {
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [depForm, setDepForm] = useState({ name: "", description: "", icon: "" });
  const [clinicForm, setClinicForm] = useState({ name: "", description: "", line1: "", city: "", country: "Bangladesh", phone: "", email: "", websiteUrl: "" });

  async function load() {
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    const [d, c] = await Promise.all([
      apiFetch<Department[]>("/api/v1/admin/departments", {}, token),
      apiFetch<Clinic[]>("/api/v1/admin/clinics", {}, token),
    ]);
    if (d.success && Array.isArray(d.data)) setDepartments(d.data); else if (!d.success) toast.error(d.message);
    if (c.success && Array.isArray(c.data)) setClinics(c.data); else if (!c.success) toast.error(c.message);
  }

  useEffect(() => {
    let active = true;
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    (async () => {
      const [d, c] = await Promise.all([
        apiFetch<Department[]>("/api/v1/admin/departments", {}, token),
        apiFetch<Clinic[]>("/api/v1/admin/clinics", {}, token),
      ]);
      if (!active) return;
      if (d.success && Array.isArray(d.data)) setDepartments(d.data);
      if (c.success && Array.isArray(c.data)) setClinics(c.data);
    })();
    return () => { active = false; };
  }, [router]);

  async function createDepartment(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken(); if (!token) return;
    const res = await apiFetch<Department>("/api/v1/admin/departments", { method: "POST", body: JSON.stringify({ ...depForm, isActive: true }) }, token);
    if (!res.success) { toast.error(res.message); return; }
    toast.success("Department created"); setDepForm({ name: "", description: "", icon: "" }); void load();
  }

  async function toggleDepartment(d: Department) {
    const token = getToken(); if (!token) return;
    const res = await apiFetch<Department>(`/api/v1/admin/departments/${d._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !d.isActive }) }, token);
    if (!res.success) { toast.error(res.message); return; }
    toast.success("Department updated"); void load();
  }

  async function createClinic(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken(); if (!token) return;
    const res = await apiFetch<Clinic>("/api/v1/admin/clinics", {
      method: "POST",
      body: JSON.stringify({
        name: clinicForm.name,
        description: clinicForm.description || undefined,
        address: { line1: clinicForm.line1, city: clinicForm.city, country: clinicForm.country },
        phone: clinicForm.phone || undefined,
        email: clinicForm.email || undefined,
        websiteUrl: clinicForm.websiteUrl || undefined,
        isActive: true,
      }),
    }, token);
    if (!res.success) { toast.error(res.message); return; }
    toast.success("Clinic created"); setClinicForm({ name: "", description: "", line1: "", city: "", country: "Bangladesh", phone: "", email: "", websiteUrl: "" }); void load();
  }

  async function toggleClinic(c: Clinic) {
    const token = getToken(); if (!token) return;
    const res = await apiFetch<Clinic>(`/api/v1/admin/clinics/${c._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !c.isActive }) }, token);
    if (!res.success) { toast.error(res.message); return; }
    toast.success("Clinic updated"); void load();
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Departments & clinics</h1>
        <p className="text-sm text-muted-foreground">Manage platform departments and clinic records used by operator profiles.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Create department</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={createDepartment}>
              <Input placeholder="Name" value={depForm.name} onChange={(e) => setDepForm({ ...depForm, name: e.target.value })} required />
              <Input placeholder="Icon (optional)" value={depForm.icon} onChange={(e) => setDepForm({ ...depForm, icon: e.target.value })} />
              <Input placeholder="Description (optional)" value={depForm.description} onChange={(e) => setDepForm({ ...depForm, description: e.target.value })} />
              <Button type="submit">Add department</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Create clinic</CardTitle></CardHeader>
          <CardContent>
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={createClinic}>
              <Input className="sm:col-span-2" placeholder="Clinic name" value={clinicForm.name} onChange={(e) => setClinicForm({ ...clinicForm, name: e.target.value })} required />
              <Input placeholder="Address line 1" value={clinicForm.line1} onChange={(e) => setClinicForm({ ...clinicForm, line1: e.target.value })} required />
              <Input placeholder="City" value={clinicForm.city} onChange={(e) => setClinicForm({ ...clinicForm, city: e.target.value })} required />
              <Input placeholder="Country" value={clinicForm.country} onChange={(e) => setClinicForm({ ...clinicForm, country: e.target.value })} required />
              <Input placeholder="Phone (optional)" value={clinicForm.phone} onChange={(e) => setClinicForm({ ...clinicForm, phone: e.target.value })} />
              <Input className="sm:col-span-2" placeholder="Email (optional)" value={clinicForm.email} onChange={(e) => setClinicForm({ ...clinicForm, email: e.target.value })} />
              <Input className="sm:col-span-2" placeholder="Website URL (optional)" value={clinicForm.websiteUrl} onChange={(e) => setClinicForm({ ...clinicForm, websiteUrl: e.target.value })} />
              <div className="sm:col-span-2"><Button type="submit">Add clinic</Button></div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Departments</CardTitle><CardDescription>{departments.length} total</CardDescription></CardHeader>
          <CardContent className="space-y-2">
            {departments.map((d) => (
              <div key={d._id} className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm">
                <div><div className="font-medium">{d.name}</div><div className="text-muted-foreground">{d.slug} · {d.isActive ? "Active" : "Inactive"}</div></div>
                <Button size="sm" variant="outline" onClick={() => void toggleDepartment(d)}>{d.isActive ? "Deactivate" : "Activate"}</Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Clinics</CardTitle><CardDescription>{clinics.length} total</CardDescription></CardHeader>
          <CardContent className="space-y-2">
            {clinics.map((c) => (
              <div key={c._id} className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm">
                <div><div className="font-medium">{c.name}</div><div className="text-muted-foreground">{c.address?.city}, {c.address?.country} · {c.isActive ? "Active" : "Inactive"}</div></div>
                <Button size="sm" variant="outline" onClick={() => void toggleClinic(c)}>{c.isActive ? "Deactivate" : "Activate"}</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
