"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, TablePagination, type DataTableColumn } from "@/components/admin/data-table";
import { TableFilters } from "@/components/admin/table-filters";
import { useAdminList } from "@/hooks/use-admin-list";
import { buildQuery } from "@/lib/admin/actions";
import { formatDate, formatMoney, label, nameOf, statusVariant } from "@/lib/admin/helpers";
import type { AdminAppointment } from "@/lib/admin/types";

const STATUSES = ["", "PENDING_PAYMENT", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
const PAYMENT_STATUSES = ["", "UNPAID", "PAID", "FAILED", "CANCELLED", "REFUNDED"];

export default function AdminAppointmentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState({ search: "", status: "", paymentStatus: "", from: "", to: "" });

  const query = buildQuery({
    page,
    limit: 10,
    search: applied.search || undefined,
    status: applied.status || undefined,
    paymentStatus: applied.paymentStatus || undefined,
    from: applied.from || undefined,
    to: applied.to || undefined,
  });
  const { rows, meta, loading, error } = useAdminList<AdminAppointment>(`/api/v1/admin/appointments${query}`);

  function applyFilters() {
    setPage(1);
    setApplied({ search, status, paymentStatus, from, to });
  }

  function resetFilters() {
    setSearch("");
    setStatus("");
    setPaymentStatus("");
    setFrom("");
    setTo("");
    setPage(1);
    setApplied({ search: "", status: "", paymentStatus: "", from: "", to: "" });
  }

  const columns: Array<DataTableColumn<AdminAppointment>> = [
    { key: "ref", header: "Reference", cell: (item) => <span className="font-medium">{item.appointmentRef}</span> },
    { key: "patient", header: "Patient", cell: (item) => (
      <div>
        <div>{item.patientName}</div>
        <div className="text-xs text-muted-foreground">{item.patientEmail}</div>
      </div>
    ) },
    { key: "specialty", header: "Department", cell: (item) => nameOf(item.departmentId) },
    { key: "schedule", header: "Schedule", cell: (item) => `${item.date} · ${item.startTime}-${item.endTime}` },
    { key: "mode", header: "Mode", cell: (item) => label(item.mode) },
    { key: "fee", header: "Fee", cell: (item) => formatMoney(item.consultationFee) },
    { key: "payment", header: "Payment", cell: (item) => <Badge variant={statusVariant(item.paymentStatus)}>{label(item.paymentStatus)}</Badge> },
    { key: "status", header: "Status", cell: (item) => <Badge variant={statusVariant(item.status)}>{label(item.status)}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Appointment monitoring</h1>
        <p className="text-sm text-muted-foreground">Track every booking across doctors and patients.</p>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        onApply={applyFilters}
        onReset={resetFilters}
        searchPlaceholder="Reference, patient name, or email..."
      >
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Status</span>
          <select className="h-10 rounded-md border bg-background px-3" value={status} onChange={(event) => setStatus(event.target.value)}>
            {STATUSES.map((option) => (
              <option key={option || "all"} value={option}>{option ? label(option) : "All statuses"}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Payment</span>
          <select className="h-10 rounded-md border bg-background px-3" value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)}>
            {PAYMENT_STATUSES.map((option) => (
              <option key={option || "all"} value={option}>{option ? label(option) : "All payments"}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">From</span>
          <input type="date" className="h-10 rounded-md border bg-background px-3" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">To</span>
          <input type="date" className="h-10 rounded-md border bg-background px-3" value={to} onChange={(event) => setTo(event.target.value)} />
        </label>
      </TableFilters>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>All appointments</CardTitle>
          <CardDescription>Server-side filtering and pagination.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(item) => item._id}
            loading={loading}
            emptyMessage="No appointments match these filters."
          />
          <div className="text-xs text-muted-foreground">Snapshot generated {formatDate(new Date().toISOString())}</div>
          <TablePagination page={page} meta={meta} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  );
}
