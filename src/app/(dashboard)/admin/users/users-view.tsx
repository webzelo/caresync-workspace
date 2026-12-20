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
import { formatDate, label, statusVariant } from "@/lib/admin/helpers";
import type { AdminUser, Role } from "@/lib/admin/types";

const ROLE_OPTIONS: Array<Role | ""> = ["", "ADMIN", "OPERATOR", "USER"];
const ACTIVE_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

type ActionKind = "role" | "status" | null;

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [isActive, setIsActive] = useState("");
  const [applied, setApplied] = useState({ search: "", role: "" as Role | "", isActive: "" });
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [action, setAction] = useState<ActionKind>(null);
  const [nextRole, setNextRole] = useState<Role>("USER");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const query = buildQuery({
    page,
    limit: 10,
    search: applied.search || undefined,
    role: applied.role || undefined,
    isActive: applied.isActive || undefined,
  });
  const { rows, meta, loading, error, reload } = useAdminList<AdminUser>(`/api/v1/admin/users${query}`);

  function applyFilters() {
    setPage(1);
    setApplied({ search, role, isActive });
  }

  function resetFilters() {
    setSearch("");
    setRole("");
    setIsActive("");
    setPage(1);
    setApplied({ search: "", role: "", isActive: "" });
  }

  async function confirm() {
    if (!selected || !action) return;
    setBusy(true);
    if (action === "role") {
      await adminMutation(
        `/api/v1/admin/users/${selected.id}/role`,
        { method: "PATCH", body: JSON.stringify({ role: nextRole }) },
        "Role updated",
      );
    } else {
      await adminMutation(
        `/api/v1/admin/users/${selected.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !selected.isActive, reason: reason || undefined }),
        },
        selected.isActive ? "User deactivated" : "User reactivated",
      );
    }
    setBusy(false);
    setSelected(null);
    setAction(null);
    setReason("");
    reload();
  }

  const columns: Array<DataTableColumn<AdminUser>> = [
    { key: "user", header: "User", cell: (user) => (
      <div>
        <div className="font-medium">{user.name || "Unnamed user"}</div>
        <div className="text-xs text-muted-foreground">{user.email}</div>
      </div>
    ) },
    { key: "role", header: "Role", cell: (user) => <Badge variant={statusVariant(user.role)}>{label(user.role)}</Badge> },
    { key: "status", header: "Status", cell: (user) => (
      <Badge variant={user.isActive ? "default" : "destructive"}>{user.isActive ? "Active" : "Inactive"}</Badge>
    ) },
    { key: "joined", header: "Joined", cell: (user) => formatDate(user.createdAt) },
    { key: "actions", header: "Actions", cell: (user) => (
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSelected(user);
            setNextRole(user.role === "OPERATOR" ? "USER" : "OPERATOR");
            setAction("role");
          }}
        >
          Change role
        </Button>
        <Button
          size="sm"
          variant={user.isActive ? "destructive" : "default"}
          onClick={() => { setSelected(user); setReason(""); setAction("status"); }}
        >
          {user.isActive ? "Deactivate" : "Reactivate"}
        </Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Users & role management</h1>
        <p className="text-sm text-muted-foreground">Review accounts, change roles, and control account access.</p>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        onApply={applyFilters}
        onReset={resetFilters}
        searchPlaceholder="Search by name or email..."
      >
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Role</span>
          <select
            className="h-10 rounded-md border bg-background px-3"
            value={role}
            onChange={(event) => setRole(event.target.value as Role | "")}
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option || "all"} value={option}>{option ? label(option) : "All roles"}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Account status</span>
          <select
            className="h-10 rounded-md border bg-background px-3"
            value={isActive}
            onChange={(event) => setIsActive(event.target.value)}
          >
            {ACTIVE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      </TableFilters>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Registered users</CardTitle>
          <CardDescription>Role changes and account access are enforced server-side.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(user) => user.id}
            loading={loading}
            emptyMessage="No users match these filters."
          />
          <TablePagination page={page} meta={meta} onPageChange={setPage} />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={action === "role" && selected !== null}
        onOpenChange={(open) => { if (!open) { setSelected(null); setAction(null); } }}
        title="Change user role"
        description={`Assign a new role to ${selected?.name || selected?.email || "this user"}.`}
        confirmLabel="Update role"
        loading={busy}
        onConfirm={() => void confirm()}
      >
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">New role</span>
          <select
            className="h-10 w-full rounded-md border bg-background px-3"
            value={nextRole}
            onChange={(event) => setNextRole(event.target.value as Role)}
          >
            {ROLE_OPTIONS.filter((option): option is Role => option !== "").map((option) => (
              <option key={option} value={option}>{label(option)}</option>
            ))}
          </select>
        </label>
      </ConfirmDialog>

      <ConfirmDialog
        open={action === "status" && selected !== null}
        onOpenChange={(open) => { if (!open) { setSelected(null); setAction(null); } }}
        title={selected?.isActive ? "Deactivate user" : "Reactivate user"}
        description={`This will ${selected?.isActive ? "block" : "restore"} access for ${selected?.email || "this user"}.`}
        confirmLabel={selected?.isActive ? "Deactivate" : "Reactivate"}
        destructive={Boolean(selected?.isActive)}
        loading={busy}
        noteValue={reason}
        notePlaceholder="Optional reason"
        onNoteChange={setReason}
        onConfirm={() => void confirm()}
      />
    </div>
  );
}
