"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { DataTable, TablePagination, type DataTableColumn } from "@/components/admin/data-table";
import { TableFilters } from "@/components/admin/table-filters";
import { useAdminList } from "@/hooks/use-admin-list";
import { adminMutation, buildQuery } from "@/lib/admin/actions";
import type { AdminClinic, AdminDepartment } from "@/lib/admin/types";

type ToggleState =
  | { kind: "department"; item: AdminDepartment }
  | { kind: "clinic"; item: AdminClinic }
  | null;

const emptyDepartment = { name: "", description: "", icon: "" };
const emptyClinic = {
  name: "",
  description: "",
  line1: "",
  city: "",
  country: "Bangladesh",
  phone: "",
  email: "",
  websiteUrl: "",
};

export default function AdminDepartmentsClinicsPage() {
  const [departmentPage, setDepartmentPage] = useState(1);
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [departmentApplied, setDepartmentApplied] = useState("");
  const [clinicPage, setClinicPage] = useState(1);
  const [clinicSearch, setClinicSearch] = useState("");
  const [clinicApplied, setClinicApplied] = useState("");
  const [departmentForm, setDepartmentForm] = useState(emptyDepartment);
  const [clinicForm, setClinicForm] = useState(emptyClinic);
  const [toggleState, setToggleState] = useState<ToggleState>(null);
  const [busy, setBusy] = useState(false);

  const departments = useAdminList<AdminDepartment>(
    `/api/v1/admin/management/departments${buildQuery({
      page: departmentPage,
      limit: 10,
      search: departmentApplied || undefined,
    })}`,
  );
  const clinics = useAdminList<AdminClinic>(
    `/api/v1/admin/management/clinics${buildQuery({
      page: clinicPage,
      limit: 10,
      search: clinicApplied || undefined,
    })}`,
  );

  async function createDepartment(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await adminMutation<AdminDepartment>(
      "/api/v1/admin/departments",
      {
        method: "POST",
        body: JSON.stringify({
          name: departmentForm.name,
          description: departmentForm.description || undefined,
          icon: departmentForm.icon || undefined,
          isActive: true,
        }),
      },
      "Department created",
    );
    setBusy(false);
    if (result) {
      setDepartmentForm(emptyDepartment);
      departments.reload();
    }
  }

  async function createClinic(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await adminMutation<AdminClinic>(
      "/api/v1/admin/clinics",
      {
        method: "POST",
        body: JSON.stringify({
          name: clinicForm.name,
          description: clinicForm.description || undefined,
          address: {
            line1: clinicForm.line1,
            city: clinicForm.city,
            country: clinicForm.country,
          },
          phone: clinicForm.phone || undefined,
          email: clinicForm.email || undefined,
          websiteUrl: clinicForm.websiteUrl || undefined,
          isActive: true,
        }),
      },
      "Clinic created",
    );
    setBusy(false);
    if (result) {
      setClinicForm(emptyClinic);
      clinics.reload();
    }
  }

  async function confirmToggle() {
    if (!toggleState) return;
    const path = toggleState.kind === "department" ? "departments" : "clinics";
    setBusy(true);
    const result = await adminMutation(
      `/api/v1/admin/${path}/${toggleState.item._id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive: !toggleState.item.isActive }),
      },
      toggleState.item.isActive ? `${toggleState.kind} deactivated` : `${toggleState.kind} activated`,
    );
    setBusy(false);
    setToggleState(null);
    if (result) {
      if (toggleState.kind === "department") departments.reload();
      else clinics.reload();
    }
  }

  const departmentColumns: Array<DataTableColumn<AdminDepartment>> = [
    {
      key: "name",
      header: "Department",
      cell: (item) => (
        <div>
          <div className="font-medium">{item.name}</div>
          <div className="text-xs text-muted-foreground">{item.slug}</div>
        </div>
      ),
    },
    { key: "description", header: "Description", cell: (item) => item.description || "-" },
    {
      key: "status",
      header: "Status",
      cell: (item) => (
        <Badge variant={item.isActive ? "default" : "destructive"}>
          {item.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      cell: (item) => (
        <Button
          size="sm"
          variant={item.isActive ? "outline" : "default"}
          onClick={() => setToggleState({ kind: "department", item })}
        >
          {item.isActive ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  const clinicColumns: Array<DataTableColumn<AdminClinic>> = [
    {
      key: "name",
      header: "Clinic",
      cell: (item) => (
        <div>
          <div className="font-medium">{item.name}</div>
          <div className="text-xs text-muted-foreground">{item.slug}</div>
        </div>
      ),
    },
    {
      key: "location",
      header: "Location",
      cell: (item) => [item.address?.city, item.address?.country].filter(Boolean).join(", ") || "-",
    },
    { key: "contact", header: "Contact", cell: (item) => item.phone || item.email || "-" },
    {
      key: "status",
      header: "Status",
      cell: (item) => (
        <Badge variant={item.isActive ? "default" : "destructive"}>
          {item.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      cell: (item) => (
        <Button
          size="sm"
          variant={item.isActive ? "outline" : "default"}
          onClick={() => setToggleState({ kind: "clinic", item })}
        >
          {item.isActive ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Departments & clinics</h1>
        <p className="text-sm text-muted-foreground">
          Manage the specialty taxonomy and clinic records used across CareSync.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create department</CardTitle>
            <CardDescription>Add a specialty that operators can select.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={(event) => void createDepartment(event)}>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Name</span>
                <Input
                  value={departmentForm.name}
                  onChange={(event) => setDepartmentForm({ ...departmentForm, name: event.target.value })}
                  placeholder="Cardiology"
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Icon (optional)</span>
                <Input
                  value={departmentForm.icon}
                  onChange={(event) => setDepartmentForm({ ...departmentForm, icon: event.target.value })}
                  placeholder="heart-pulse"
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Description (optional)</span>
                <Input
                  value={departmentForm.description}
                  onChange={(event) => setDepartmentForm({ ...departmentForm, description: event.target.value })}
                  placeholder="Heart and cardiovascular care"
                />
              </label>
              <Button type="submit" disabled={busy}>Add department</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Create clinic</CardTitle>
            <CardDescription>Register a physical care location.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3 sm:grid-cols-2"
              onSubmit={(event) => void createClinic(event)}
            >
              <label className="space-y-1.5 text-sm sm:col-span-2">
                <span className="font-medium">Clinic name</span>
                <Input
                  value={clinicForm.name}
                  onChange={(event) => setClinicForm({ ...clinicForm, name: event.target.value })}
                  placeholder="City Heart Clinic"
                  required
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Address line</span>
                <Input
                  value={clinicForm.line1}
                  onChange={(event) => setClinicForm({ ...clinicForm, line1: event.target.value })}
                  placeholder="12 Health Road"
                  required
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">City</span>
                <Input
                  value={clinicForm.city}
                  onChange={(event) => setClinicForm({ ...clinicForm, city: event.target.value })}
                  placeholder="Dhaka"
                  required
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Country</span>
                <Input
                  value={clinicForm.country}
                  onChange={(event) => setClinicForm({ ...clinicForm, country: event.target.value })}
                  required
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Phone (optional)</span>
                <Input
                  value={clinicForm.phone}
                  onChange={(event) => setClinicForm({ ...clinicForm, phone: event.target.value })}
                  placeholder="+880 1700 000000"
                />
              </label>
              <label className="space-y-1.5 text-sm sm:col-span-2">
                <span className="font-medium">Email (optional)</span>
                <Input
                  type="email"
                  value={clinicForm.email}
                  onChange={(event) => setClinicForm({ ...clinicForm, email: event.target.value })}
                  placeholder="hello@clinic.example"
                />
              </label>
              <label className="space-y-1.5 text-sm sm:col-span-2">
                <span className="font-medium">Website URL (optional)</span>
                <Input
                  type="url"
                  value={clinicForm.websiteUrl}
                  onChange={(event) => setClinicForm({ ...clinicForm, websiteUrl: event.target.value })}
                  placeholder="https://clinic.example"
                />
              </label>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={busy}>Add clinic</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Departments</CardTitle>
          <CardDescription>Searchable, server-paginated specialty records.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <TableFilters
            search={departmentSearch}
            onSearchChange={setDepartmentSearch}
            onApply={() => { setDepartmentPage(1); setDepartmentApplied(departmentSearch); }}
            onReset={() => {
              setDepartmentSearch("");
              setDepartmentApplied("");
              setDepartmentPage(1);
            }}
            searchPlaceholder="Search department name or slug..."
          />
          {departments.error ? <p className="text-sm text-destructive">{departments.error}</p> : null}
          <DataTable
            columns={departmentColumns}
            rows={departments.rows}
            rowKey={(item) => item._id}
            loading={departments.loading}
            emptyMessage="No departments match this search."
          />
          <TablePagination
            page={departmentPage}
            meta={departments.meta}
            onPageChange={setDepartmentPage}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Clinics</CardTitle>
          <CardDescription>Searchable, server-paginated clinic records.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <TableFilters
            search={clinicSearch}
            onSearchChange={setClinicSearch}
            onApply={() => { setClinicPage(1); setClinicApplied(clinicSearch); }}
            onReset={() => {
              setClinicSearch("");
              setClinicApplied("");
              setClinicPage(1);
            }}
            searchPlaceholder="Search clinic name, slug, or city..."
          />
          {clinics.error ? <p className="text-sm text-destructive">{clinics.error}</p> : null}
          <DataTable
            columns={clinicColumns}
            rows={clinics.rows}
            rowKey={(item) => item._id}
            loading={clinics.loading}
            emptyMessage="No clinics match this search."
          />
          <TablePagination
            page={clinicPage}
            meta={clinics.meta}
            onPageChange={setClinicPage}
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={toggleState !== null}
        onOpenChange={(open) => { if (!open) setToggleState(null); }}
        title={toggleState && toggleState.item.isActive ? `Deactivate ${toggleState.kind}` : `Activate ${toggleState?.kind ?? "record"}`}
        description={`This will ${toggleState?.item.isActive ? "hide" : "restore"} ${toggleState?.item.name ?? "this record"} from operator selection.`}
        confirmLabel={toggleState?.item.isActive ? "Deactivate" : "Activate"}
        destructive={Boolean(toggleState?.item.isActive)}
        loading={busy}
        onConfirm={() => void confirmToggle()}
      />
    </div>
  );
}
