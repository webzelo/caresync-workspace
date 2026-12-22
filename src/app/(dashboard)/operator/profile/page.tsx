"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { signOut } from "@/lib/auth/session";

type Department = { _id: string; name: string; slug: string };
type Clinic = { _id: string; name: string; slug: string };

type DoctorProfile = {
  _id?: string;
  name: string;
  phone?: string;
  profileImageUrl?: string;
  bio?: string;
  departmentId?: string | { _id: string; name: string };
  clinicId?: string | { _id: string; name: string } | null;
  specialties?: string[];
  qualifications?: string[];
  licenseNumber?: string;
  licenseDocumentUrl?: string;
  clinicName?: string;
  clinicAddress?: string;
  location?: string;
  consultationFee?: number;
  consultationModes?: Array<"ONLINE" | "IN_PERSON">;
  experienceYears?: number;
  verificationStatus?: "PENDING" | "APPROVED" | "REJECTED";
  isVerifiedBadge?: boolean;
  isActive?: boolean;
  verificationNote?: string;
};

const empty: DoctorProfile = {
  name: "",
  phone: "",
  profileImageUrl: "",
  bio: "",
  departmentId: "",
  clinicId: "",
  specialties: [],
  qualifications: [],
  licenseNumber: "",
  licenseDocumentUrl: "",
  clinicName: "",
  clinicAddress: "",
  location: "",
  consultationFee: 0,
  consultationModes: ["ONLINE"],
  experienceYears: 0,
};

function asId(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value && "_id" in value) return String((value as { _id: unknown })._id);
  return "";
}

export default function OperatorProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<DoctorProfile>(empty);
  const [exists, setExists] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [specialtiesText, setSpecialtiesText] = useState("");
  const [qualificationsText, setQualificationsText] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) { router.replace("/login"); return; }
    (async () => {
      const [me, dep, cli] = await Promise.all([
        apiFetch<DoctorProfile | null>("/api/v1/me/doctor-profile", {}, token),
        apiFetch<Department[]>("/api/v1/operator/meta/departments", {}, token),
        apiFetch<Clinic[]>("/api/v1/operator/meta/clinics", {}, token),
      ]);
      if (!me.success && me.message.includes("Insufficient role")) {
        toast.error("Operator access required");
        await signOut();
        router.replace("/login");
        return;
      }
      if (dep.success && Array.isArray(dep.data)) setDepartments(dep.data);
      if (cli.success && Array.isArray(cli.data)) setClinics(cli.data);
      if (me.success && me.data) {
        const d = me.data;
        setProfile({
          ...empty,
          ...d,
          departmentId: asId(d.departmentId),
          clinicId: asId(d.clinicId),
          consultationModes: d.consultationModes?.length ? d.consultationModes : ["ONLINE"],
        });
        setSpecialtiesText((d.specialties ?? []).join(", "));
        setQualificationsText((d.qualifications ?? []).join(", "));
        setExists(true);
      }
      setLoading(false);
    })();
  }, [router]);

  function set<K extends keyof DoctorProfile>(key: K, value: DoctorProfile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  async function uploadImage(file: File) {
    const token = getToken(); if (!token) return;
    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result ?? "");
          const comma = result.indexOf(",");
          resolve(comma >= 0 ? result.slice(comma + 1) : result);
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      const res = await apiFetch<{ url: string }>("/api/v1/uploads/image", {
        method: "POST",
        body: JSON.stringify({ imageBase64: base64, fileName: file.name }),
      }, token);
      if (!res.success || !res.data?.url) { toast.error(res.message || "Upload failed"); return; }
      set("profileImageUrl", res.data.url);
      toast.success("Image uploaded");
    } finally { setUploading(false); }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken(); if (!token) { router.replace("/login"); return; }
    if (!profile.consultationModes?.length) {
      toast.error("Select at least one consultation mode (Online or In-person).");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: profile.name,
        phone: profile.phone || undefined,
        profileImageUrl: profile.profileImageUrl || undefined,
        bio: profile.bio || undefined,
        departmentId: profile.departmentId,
        clinicId: profile.clinicId || undefined,
        specialties: specialtiesText.split(",").map((s) => s.trim()).filter(Boolean),
        qualifications: qualificationsText.split(",").map((s) => s.trim()).filter(Boolean),
        licenseNumber: profile.licenseNumber,
        licenseDocumentUrl: profile.licenseDocumentUrl,
        clinicName: profile.clinicName || undefined,
        clinicAddress: profile.clinicAddress || undefined,
        location: profile.location,
        consultationFee: Number(profile.consultationFee || 0),
        consultationModes: profile.consultationModes,
        experienceYears: profile.experienceYears ? Number(profile.experienceYears) : undefined,
      };
      const res = await apiFetch<DoctorProfile>("/api/v1/me/doctor-profile", {
        method: exists ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }, token);
      if (!res.success) { toast.error(res.message || "Could not save profile"); return; }
      toast.success(res.message || "Profile saved");
      if (res.data) {
        setProfile((p) => ({ ...p, ...res.data, departmentId: asId(res.data?.departmentId), clinicId: asId(res.data?.clinicId) }));
        setExists(true);
      }
    } finally { setSaving(false); }
  }

  if (loading) return <main className="mx-auto max-w-4xl p-6">Loading profile...</main>;

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Doctor profile & verification</h1>
        <p className="text-sm text-muted-foreground">Create or update your specialist profile. Updates are reviewed by an admin before public listing.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Verification status</CardTitle>
          <CardDescription>Only approved, active, verified doctors appear in public listings.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
          <div><span className="text-muted-foreground">Status:</span> <span className="font-medium">{profile.verificationStatus ?? "NOT SUBMITTED"}</span></div>
          <div><span className="text-muted-foreground">Verified badge:</span> <span className="font-medium">{profile.isVerifiedBadge ? "Yes" : "No"}</span></div>
          <div><span className="text-muted-foreground">Account active:</span> <span className="font-medium">{profile.isActive === false ? "No" : "Yes"}</span></div>
          {profile.verificationNote ? <div className="sm:col-span-2"><span className="text-muted-foreground">Admin note:</span> {profile.verificationNote}</div> : null}
        </CardContent>
      </Card>

      <form onSubmit={onSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Professional details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required><Input value={profile.name ?? ""} onChange={(e) => set("name", e.target.value)} required /></Field>
            <Field label="Phone"><Input value={profile.phone ?? ""} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Department" required>
              <select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={asId(profile.departmentId)} onChange={(e) => set("departmentId", e.target.value)} required>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Clinic affiliation">
              <select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={asId(profile.clinicId)} onChange={(e) => set("clinicId", e.target.value || "") }>
                <option value="">Independent / no clinic</option>
                {clinics.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Location / city" required><Input value={profile.location ?? ""} onChange={(e) => set("location", e.target.value)} required /></Field>
            <Field label="Consultation fee (BDT)" required><Input type="number" min={0} value={profile.consultationFee ?? 0} onChange={(e) => set("consultationFee", Number(e.target.value))} required /></Field>
            <Field label="Experience (years)"><Input type="number" min={0} max={80} value={profile.experienceYears ?? 0} onChange={(e) => set("experienceYears", Number(e.target.value))} /></Field>
            <Field label="Consultation modes">
              <div className="flex gap-4 pt-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={profile.consultationModes?.includes("ONLINE") ?? false} onChange={(e) => {
                  const next = new Set(profile.consultationModes ?? []);
                  if (e.target.checked) next.add("ONLINE"); else next.delete("ONLINE");
                  set("consultationModes", Array.from(next) as DoctorProfile["consultationModes"]);
                }} /> Online</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={profile.consultationModes?.includes("IN_PERSON") ?? false} onChange={(e) => {
                  const next = new Set(profile.consultationModes ?? []);
                  if (e.target.checked) next.add("IN_PERSON"); else next.delete("IN_PERSON");
                  set("consultationModes", Array.from(next) as DoctorProfile["consultationModes"]);
                }} /> In-person</label>
              </div>
            </Field>
            <div className="sm:col-span-2"><Field label="Bio"><textarea className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm" value={profile.bio ?? ""} onChange={(e) => set("bio", e.target.value)} /></Field></div>
            <Field label="Specialties (comma separated)"><Input value={specialtiesText} onChange={(e) => setSpecialtiesText(e.target.value)} placeholder="Cardiology, ECG" /></Field>
            <Field label="Qualifications (comma separated)"><Input value={qualificationsText} onChange={(e) => setQualificationsText(e.target.value)} placeholder="MBBS, FCPS" /></Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Credentials & documents</CardTitle><CardDescription>Provide license/certificate information for admin review. URLs must be valid http/https links.</CardDescription></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Medical license number" required><Input value={profile.licenseNumber ?? ""} onChange={(e) => set("licenseNumber", e.target.value)} required /></Field>
            <Field label="License/certificate document URL" required><Input value={profile.licenseDocumentUrl ?? ""} onChange={(e) => set("licenseDocumentUrl", e.target.value)} placeholder="https://..." required /></Field>
            <Field label="Profile image URL"><Input value={profile.profileImageUrl ?? ""} onChange={(e) => set("profileImageUrl", e.target.value)} placeholder="https://..." /></Field>
            <Field label="Upload profile image (ImgBB)">
              <Input type="file" accept="image/*" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f); }} />
              <p className="mt-1 text-xs text-muted-foreground">{uploading ? "Uploading..." : "Uploads via server to ImgBB; URL is saved above."}</p>
            </Field>
            <Field label="Clinic name"><Input value={profile.clinicName ?? ""} onChange={(e) => set("clinicName", e.target.value)} /></Field>
            <Field label="Clinic address"><Input value={profile.clinicAddress ?? ""} onChange={(e) => set("clinicAddress", e.target.value)} /></Field>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : exists ? "Update & resubmit for review" : "Submit for verification"}</Button>
          <Button type="button" variant="outline" onClick={() => { void (async () => { await signOut(); toast.success("Signed out"); router.push("/login"); router.refresh(); })(); }}>Sign out</Button>
        </div>
      </form>
    </main>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return <label className="block space-y-1.5"><span className="text-sm font-medium">{label}{required ? " *" : ""}</span>{children}</label>;
}
