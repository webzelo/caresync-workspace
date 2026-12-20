"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, TablePagination, type DataTableColumn } from "@/components/admin/data-table";
import { TableFilters } from "@/components/admin/table-filters";
import { useAdminList } from "@/hooks/use-admin-list";
import { buildQuery } from "@/lib/admin/actions";
import { formatDate, formatMoney, label, refName, statusVariant } from "@/lib/admin/helpers";
import type { AdminPayment } from "@/lib/admin/types";

const STATUSES = ["", "INITIATED", "VALIDATION_PENDING", "PAID", "FAILED", "CANCELLED"];

export default function AdminTransactionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState({ search: "", status: "", from: "", to: "" });

  const query = buildQuery({
    page,
    limit: 10,
    search: applied.search || undefined,
    status: applied.status || undefined,
    from: applied.from || undefined,
    to: applied.to || undefined,
  });
  const { rows, meta, loading, error } = useAdminList<AdminPayment>(`/api/v1/admin/transactions${query}`);

  function applyFilters() {
    setPage(1);
    setApplied({ search, status, from, to });
  }

  function resetFilters() {
    setSearch("");
    setStatus("");
    setFrom("");
    setTo("");
    setPage(1);
    setApplied({ search: "", status: "", from: "", to: "" });
  }

  const columns: Array<DataTableColumn<AdminPayment>> = [
    { key: "transaction", header: "Transaction ID", cell: (item) => <span className="font-medium">{item.transactionId}</span> },
    { key: "booking", header: "Booking", cell: (item) => refName(item.appointmentId) },
    { key: "patient", header: "Patient ID", cell: (item) => item.patientId },
    { key: "gateway", header: "Gateway", cell: (item) => item.gateway },
    { key: "amount", header: "Amount", cell: (item) => formatMoney(item.amount, item.currency) },
    { key: "status", header: "Status", cell: (item) => <Badge variant={statusVariant(item.status)}>{label(item.status)}</Badge> },
    { key: "created", header: "Created", cell: (item) => formatDate(item.createdAt) },
    { key: "paid", header: "Paid at", cell: (item) => formatDate(item.paidAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Transaction audit</h1>
        <p className="text-sm text-muted-foreground">Immutable SSLCommerz records with amounts and payment states.</p>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        onApply={applyFilters}
        onReset={resetFilters}
        searchPlaceholder="Transaction or validation ID..."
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
          <CardTitle>Payment records</CardTitle>
          <CardDescription>Only server-verified statuses appear in the audit trail.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(item) => item._id}
            loading={loading}
            emptyMessage="No transactions match these filters."
          />
          <TablePagination page={page} meta={meta} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  );
}
