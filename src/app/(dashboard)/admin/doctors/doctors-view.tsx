"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { DataTable, TablePagination, type DataTableColumn } from "@/components/admin/data-table";
import { TableFilters } from "@/components/admin/table-filters";
import { useAdminList } from "@/hooks/use-admin-list";
import { adminMutation, buildQuery } from "@/lib/admin/actions";
import { formatMoney, label, nameOf, statusVariant } from "@/lib/admin/helpers";
import type { AdminDepartment, AdminDoctor } from "@/lib/admin/types";

const STATUSES = ["", "PENDING", "APPROVED", "REJECTED", "SUSPENDED"];

type DialogState =
  | { kind: "verify"; doctor: AdminDoctor; decision: "APPROVE" | "REJECT" }
  | { kind: "suspend"; doctor: AdminDoctor }
  | { kind: "badge"; doctor: AdminDoctor }
  | { kind: "create" }
  | null;

type CreateSpecialistForm = {
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  licenseNumber: string;
  licenseDocumentUrl: string;
  location: string;
  consultationFee: string;
  consultationModes: Array<"ONLINE" | "IN_PERSON">;
  specialties: string;
  qualifications: string;
  bio: string;
  profileImageUrl: string;
};

const emptyCreateForm: CreateSpecialistForm = {
  name: "",
  email: "",
  phone: "",
  departmentId: "",
  licenseNumber: "",
  licenseDocumentUrl: "",
  location: "",
  consultationFee: "",
  consultationModes: ["ONLINE"],
  specialties: "",
  qualifications: "",
  bio: "",
  profileImageUrl: "",
};

export default function AdminDoctorsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [applied, setApplied] = useState({ search: "", status: "", departmentId: "" });
  const [dialog, setDialog] = useState<DialogState>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [createForm, setCreateForm] = useState<CreateSpecialistForm>(emptyCreateForm);
  const [createdPassword, setCreatedPassword] = useState<{ email: string; password: string } | null>(null);

  const query = buildQuery({
    page,
    limit: 10,
    search: applied.search || undefined,
    status: applied.status || undefined,
    departmentId: applied.departmentId || undefined,
  });
  const { rows, meta, loading, error, reload } = useAdminList<AdminDoctor>(`/api/v1/admin/management/doctors${query}`);
  const departments = useAdminList<AdminDepartment>("/api/v1/admin/management/departments?limit=100");

  function applyFilters() {
    setPage(1);
    setApplied({ search, status, departmentId });
  }

  function resetFilters() {
    setSearch("");
    setStatus("");
    setDepartmentId("");
    setPage(1);
    setApplied({ search: "", status: "", departmentId: "" });
  }

  function openDialog(next: DialogState) {
    setNote("");
    setDialog(next);
  }

  async function submitCreateSpecialist() {
    if (!createForm.name.trim() || !createForm.email.trim() || !createForm.departmentId || !createForm.licenseNumber || !createForm.licenseDocumentUrl || !createForm.location || !createForm.consultationFee) {
      toast.error("Please fill all required specialist fields.");
      return;
    }
    if (createForm.consultationModes.length === 0) {
      toast.error("Select at least one consultation mode.");
      return;
    }
    setBusy(true);
    const result = await adminMutation<{ temporaryPassword: string; userId: string; doctor?: { email?: string } }>(
      "/api/v1/admin/doctors",
      {
        method: "POST",
        body: JSON.stringify({
          name: createForm.name.trim(),
          email: createForm.email.trim().toLowerCase(),
          phone: createForm.phone.trim() || undefined,
          departmentId: createForm.departmentId,
          licenseNumber: createForm.licenseNumber.trim(),
          licenseDocumentUrl: createForm.licenseDocumentUrl.trim(),
          location: createForm.location.trim(),
          consultationFee: Number(createForm.consultationFee),
          consultationModes: createForm.consultationModes,
          specialties: createForm.specialties.split(",").map((v) => v.trim()).filter(Boolean),
          qualifications: createForm.qualifications.split(",").map((v) => v.trim()).filter(Boolean),
          bio: createForm.bio.trim() || undefined,
          profileImageUrl: createForm.profileImageUrl.trim() || undefined,
          createInitialSlots: true,
        }),
      },
      "Specialist created",
    );
    setBusy(false);
    if (result?.success && result.data?.temporaryPassword) {
      setCreatedPassword({ email: createForm.email.trim().toLowerCase(), password: result.data.temporaryPassword });
      setCreateForm(emptyCreateForm);
      setDialog(null);
      reload();
    }
  }

  async function confirm() {
    if (!dialog || dialog.kind === "create") return;
    setBusy(true);
    if (dialog.kind === "verify") {
      await adminMutation(
        `/api/v1/admin/doctors/${dialog.doctor._id}/verify`,
        {
          method: "PATCH",
          body: JSON.stringify({
            action: dialog.decision,
            verificationNote: note || undefined,
            ...(dialog.decision === "APPROVE" ? { isVerifiedBadge: true } : {}),
          }),
        },
        dialog.decision === "APPROVE" ? "Doctor approved" : "Doctor rejected",
      );
    } else if (dialog.kind === "badge") {
      await adminMutation(
        `/api/v1/admin/doctors/${dialog.doctor._id}/verify`,
        {
          method: "PATCH",
          body: JSON.stringify({
            action: "APPROVE",
            verificationNote: note || undefined,
            isVerifiedBadge: !dialog.doctor.isVerifiedBadge,
          }),
        },
        dialog.doctor.isVerifiedBadge ? "Verification badge removed" : "Verification badge enabled",
      );
    } else {
      await adminMutation(
        `/api/v1/admin/doctors/${dialog.doctor._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !dialog.doctor.isActive, reason: note || undefined }),
        },
        dialog.doctor.isActive ? "Doctor suspended" : "Doctor reactivated",
      );
    }
    setBusy(false);
    setDialog(null);
    reload();
  }

  const columns: Array<DataTableColumn<AdminDoctor>> = [
    { key: "doctor", header: "Doctor", cell: (doctor) => (
      <div>
        <div className="font-medium">{doctor.name}</div>
        <div className="text-xs text-muted-foreground">{doctor.email}</div>
      </div>
    ) },
    { key: "department", header: "Department", cell: (doctor) => nameOf(doctor.departmentId) },
    { key: "license", header: "License", cell: (doctor) => (
      <a className="text-primary underline" href={doctor.licenseDocumentUrl} target="_blank" rel="noreferrer">
        {doctor.licenseNumber}
      </a>
    ) },
    { key: "location", header: "Location", cell: (doctor) => doctor.location || "-" },
    { key: "fee", header: "Fee", cell: (doctor) => typeof doctor.consultationFee === "number" ? formatMoney(doctor.consultationFee) : "-" },
    { key: "verification", header: "Verification", cell: (doctor) => <Badge variant={statusVariant(doctor.verificationStatus)}>{label(doctor.verificationStatus)}</Badge> },
    { key: "access", header: "Access", cell: (doctor) => (
      <div className="flex flex-wrap gap-1">
        <Badge variant={doctor.isVerifiedBadge ? "default" : "outline"}>Badge {doctor.isVerifiedBadge ? "on" : "off"}</Badge>
        <Badge variant={doctor.isActive ? "default" : "destructive"}>{doctor.isActive ? "Active" : "Suspended"}</Badge>
      </div>
    ) },
    { key: "actions", header: "Actions", cell: (doctor) => (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => openDialog({ kind: "verify", doctor, decision: "APPROVE" })}>Approve</Button>
        <Button size="sm" variant="outline" onClick={() => openDialog({ kind: "verify", doctor, decision: "REJECT" })}>Reject</Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => openDialog({ kind: "badge", doctor })}
          disabled={doctor.verificationStatus !== "APPROVED"}
          title={doctor.verificationStatus !== "APPROVED" ? "Approve the doctor before managing the badge" : undefined}
        >
          {doctor.isVerifiedBadge ? "Remove badge" : "Give badge"}
        </Button>
        <Button
          size="sm"
          variant={doctor.isActive ? "destructive" : "default"}
          onClick={() => openDialog({ kind: "suspend", doctor })}
        >
          {doctor.isActive ? "Suspend" : "Reactivate"}
        </Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Doctor verification & management</h1>
          <p className="text-sm text-muted-foreground">Inspect credentials, verify applications, suspend access, or add an approved specialist account.</p>
        </div>
        <Button onClick={() => openDialog({ kind: "create" })}>Add specialist</Button>
      </div>

      {createdPassword ? (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Specialist account created</CardTitle>
            <CardDescription>Share this temporary password securely. It is shown only once.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><span className="font-medium">Email:</span> {createdPassword.email}</p>
            <p><span className="font-medium">Temporary password:</span> <code className="rounded bg-background px-2 py-1">{createdPassword.password}</code></p>
            <div className="flex gap-2 pt-1">
              <Button size="sm" variant="outline" onClick={() => void navigator.clipboard.writeText(createdPassword.password)}>Copy password</Button>
              <Button size="sm" variant="ghost" onClick={() => setCreatedPassword(null)}>Dismiss</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        onApply={applyFilters}
        onReset={resetFilters}
        searchPlaceholder="Name, email, license, or location..."
      >
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Verification</span>
          <select className="h-10 rounded-md border bg-background px-3" value={status} onChange={(event) => setStatus(event.target.value)}>
            {STATUSES.map((option) => (
              <option key={option || "all"} value={option}>{option ? label(option) : "All statuses"}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Department</span>
          <select className="h-10 rounded-md border bg-background px-3" value={departmentId} onChange={(event) => setDepartmentId(event.target.value)}>
            <option value="">All departments</option>
            {departments.rows.map((department) => (
              <option key={department._id} value={department._id}>{department.name}</option>
            ))}
          </select>
        </label>
      </TableFilters>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Doctor applications</CardTitle>
          <CardDescription>Approval status controls public visibility and booking eligibility.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(doctor) => doctor._id}
            loading={loading}
            emptyMessage="No doctor applications match these filters."
          />
          <TablePagination page={page} meta={meta} onPageChange={setPage} />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={dialog?.kind === "verify"}
        onOpenChange={(open) => { if (!open) setDialog(null); }}
        title={dialog?.kind === "verify" && dialog.decision === "APPROVE" ? "Approve doctor" : "Reject doctor"}
        description={`Confirm verification for ${dialog?.kind === "verify" ? dialog.doctor.name : "this doctor"}.`}
        confirmLabel={dialog?.kind === "verify" && dialog.decision === "REJECT" ? "Reject" : "Approve"}
        destructive={dialog?.kind === "verify" && dialog.decision === "REJECT"}
        loading={busy}
        noteValue={note}
        notePlaceholder="Verification note (optional)"
        onNoteChange={setNote}
        onConfirm={() => void confirm()}
      />

      <ConfirmDialog
        open={dialog?.kind === "badge"}
        onOpenChange={(open) => { if (!open) setDialog(null); }}
        title={dialog?.kind === "badge" && dialog.doctor.isVerifiedBadge ? "Remove verification badge" : "Enable verification badge"}
        description={`This controls the public verified badge for ${dialog?.kind === "badge" ? dialog.doctor.name : "this doctor"}. The account must remain approved.`}
        confirmLabel={dialog?.kind === "badge" && dialog.doctor.isVerifiedBadge ? "Remove badge" : "Enable badge"}
        destructive={dialog?.kind === "badge" ? dialog.doctor.isVerifiedBadge : false}
        loading={busy}
        noteValue={note}
        notePlaceholder="Note (optional)"
        onNoteChange={setNote}
        onConfirm={() => void confirm()}
      />

      <ConfirmDialog
        open={dialog?.kind === "suspend"}
        onOpenChange={(open) => { if (!open) setDialog(null); }}
        title={(dialog?.kind === "suspend" && dialog.doctor.isActive) ? "Suspend doctor" : "Reactivate doctor"}
        description={`This will ${dialog?.kind === "suspend" && dialog.doctor.isActive ? "hide" : "restore"} public listings for ${dialog?.kind === "suspend" ? dialog.doctor.name : "this doctor"}.`}
        confirmLabel={(dialog?.kind === "suspend" && dialog.doctor.isActive) ? "Suspend" : "Reactivate"}
        destructive={(dialog?.kind === "suspend" && dialog.doctor.isActive)}
        loading={busy}
        noteValue={note}
        notePlaceholder="Reason (optional)"
        onNoteChange={setNote}
        onConfirm={() => void confirm()}
      />

      <ConfirmDialog
        open={dialog?.kind === "create"}
        onOpenChange={(open) => { if (!open) setDialog(null); }}
        title="Add approved specialist"
        description="Creates a real Operator account and an approved doctor profile. The temporary password will be shown once after creation."
        confirmLabel="Create specialist"
        loading={busy}
        onConfirm={() => void submitCreateSpecialist()}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm"><span className="font-medium">Full name *</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.name} onChange={(e)=>setCreateForm({...createForm,name:e.target.value})} required /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Email *</span><input type="email" className="h-10 w-full rounded-md border bg-background px-3" value={createForm.email} onChange={(e)=>setCreateForm({...createForm,email:e.target.value})} required /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Phone</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.phone} onChange={(e)=>setCreateForm({...createForm,phone:e.target.value})} /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Department *</span>
            <select className="h-10 w-full rounded-md border bg-background px-3" value={createForm.departmentId} onChange={(e)=>setCreateForm({...createForm,departmentId:e.target.value})} required>
              <option value="">Select department</option>
              {departments.rows.map((d)=>(<option key={d._id} value={d._id}>{d.name}</option>))}
            </select>
          </label>
          <label className="space-y-1 text-sm"><span className="font-medium">License number *</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.licenseNumber} onChange={(e)=>setCreateForm({...createForm,licenseNumber:e.target.value})} required /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">License document URL *</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.licenseDocumentUrl} onChange={(e)=>setCreateForm({...createForm,licenseDocumentUrl:e.target.value})} placeholder="https://..." required /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Location *</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.location} onChange={(e)=>setCreateForm({...createForm,location:e.target.value})} required /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Consultation fee (BDT) *</span><input type="number" min="0" className="h-10 w-full rounded-md border bg-background px-3" value={createForm.consultationFee} onChange={(e)=>setCreateForm({...createForm,consultationFee:e.target.value})} required /></label>
          <label className="space-y-1 text-sm sm:col-span-2"><span className="font-medium">Consultation modes *</span>
            <div className="flex flex-wrap gap-4 rounded-md border px-3 py-2">
              {(["ONLINE","IN_PERSON"] as const).map((mode)=> (
                <label key={mode} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={createForm.consultationModes.includes(mode)} onChange={(e)=>{
                    const next = e.target.checked ? Array.from(new Set([...createForm.consultationModes, mode])) : createForm.consultationModes.filter((m)=>m!==mode);
                    setCreateForm({...createForm, consultationModes: next.length ? next : createForm.consultationModes});
                  }} />
                  {mode === "ONLINE" ? "Online" : "In-person"}
                </label>
              ))}
            </div>
          </label>
          <label className="space-y-1 text-sm"><span className="font-medium">Specialties (comma separated)</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.specialties} onChange={(e)=>setCreateForm({...createForm,specialties:e.target.value})} /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Qualifications (comma separated)</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.qualifications} onChange={(e)=>setCreateForm({...createForm,qualifications:e.target.value})} /></label>
          <label className="space-y-1 text-sm sm:col-span-2"><span className="font-medium">Profile image URL</span><input className="h-10 w-full rounded-md border bg-background px-3" value={createForm.profileImageUrl} onChange={(e)=>setCreateForm({...createForm,profileImageUrl:e.target.value})} placeholder="https://..." /></label>
          <label className="space-y-1 text-sm sm:col-span-2"><span className="font-medium">Bio</span><textarea className="min-h-20 w-full rounded-md border bg-background px-3 py-2" value={createForm.bio} onChange={(e)=>setCreateForm({...createForm,bio:e.target.value})} /></label>
        </div>
      </ConfirmDialog>
    </div>
  );
}







