"use client";

import { useState } from "react";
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
  | null;

export default function AdminDoctorsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [applied, setApplied] = useState({ search: "", status: "", departmentId: "" });
  const [dialog, setDialog] = useState<DialogState>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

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

  async function confirm() {
    if (!dialog) return;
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
      <div>
        <h1 className="text-2xl font-semibold">Doctor verification & management</h1>
        <p className="text-sm text-muted-foreground">Inspect credentials, verify applications, and suspend operator access.</p>
      </div>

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
        open={dialog?.kind === "suspend"}
        onOpenChange={(open) => { if (!open) setDialog(null); }}
        title={dialog?.kind === "suspend" && dialog.doctor.isActive ? "Suspend doctor" : "Reactivate doctor"}
        description={`This will ${dialog?.kind === "suspend" && dialog.doctor.isActive ? "hide" : "restore"} public listings for ${
          dialog?.kind === "suspend" ? dialog.doctor.name : "this doctor"
        }.`}
        confirmLabel={dialog?.kind === "suspend" && dialog.doctor.isActive ? "Suspend" : "Reactivate"}
        destructive={dialog?.kind === "suspend" && dialog.doctor.isActive}
        loading={busy}
        noteValue={note}
        notePlaceholder="Reason (optional)"
        onNoteChange={setNote}
        onConfirm={() => void confirm()}
      />
    </div>
  );
}
