"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

type Me = {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  profileImageUrl?: string | null;
  phone?: string | null;
  bio?: string | null;
};

type ProfileForm = { name: string; phone: string; bio: string; image: string };

export default function PatientProfilePage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<ProfileForm>({ name: "", phone: "", bio: "", image: "" });

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    (async () => {
      const res = await apiFetch<Me>("/api/v1/me", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) {
        toast.error(res.message || "Failed to load profile");
        return;
      }
      setMe(res.data);
      setForm({
        name: res.data.name ?? "",
        phone: res.data.phone ?? "",
        bio: res.data.bio ?? "",
        image: res.data.image ?? res.data.profileImageUrl ?? "",
      });
    })();

    return () => {
      active = false;
    };
  }, [router]);

  async function uploadAvatar(file: File) {
    const token = getToken();
    if (!token) return;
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

      const res = await apiFetch<{ url: string }>(
        "/api/v1/uploads/image",
        { method: "POST", body: JSON.stringify({ imageBase64: base64, fileName: file.name }) },
        token,
      );
      if (!res.success || !res.data?.url) {
        toast.error(res.message || "Avatar upload failed");
        return;
      }
      setForm((current) => ({ ...current, image: res.data!.url }));
      toast.success("Avatar uploaded. Save changes to apply it.");
    } catch {
      toast.error("Could not read the selected image file");
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken();
    if (!token) return;
    setSaving(true);
    try {
      const res = await apiFetch<Me>(
        "/api/v1/me",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: form.name.trim(),
            phone: form.phone.trim(),
            bio: form.bio.trim(),
            image: form.image.trim(),
            profileImageUrl: form.image.trim(),
          }),
        },
        token,
      );
      if (!res.success || !res.data) {
        toast.error(res.message || "Could not save profile");
        return;
      }
      setMe(res.data);
      toast.success("Profile updated");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Profile settings</h1>
        <p className="text-sm text-muted-foreground">
          Update your personal information, bio, and profile photo.
        </p>
      </div>

      {loading ? (
        <p>Loading profile...</p>
      ) : !me ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">Profile not found.</CardContent>
        </Card>
      ) : (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>{me.email}</CardTitle>
            <CardDescription>Role: {me.role}</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={save}>
              <div className="flex items-center gap-4">
                {form.image ? (
                  <div
                    role="img"
                    aria-label="Profile preview"
                    className="size-16 rounded-full border bg-cover bg-center"
                    style={{ backgroundImage: `url("${form.image.replace(/"/g, "")}")` }}
                  />
                ) : (
                  <div className="grid size-16 place-items-center rounded-full bg-muted text-lg font-semibold text-muted-foreground">
                    {(form.name || me.name || "P").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="space-y-1">
                  <span className="block text-sm font-medium">Upload profile photo</span>
                  <Input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void uploadAvatar(file);
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    {uploading
                      ? "Uploading to ImgBB..."
                      : "Uploaded securely through the server to ImgBB."}
                  </p>
                </div>
              </div>

              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Full name</span>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Phone</span>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Bio</span>
                <textarea
                  className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Share relevant health goals or preferences for your consultations"
                  maxLength={1000}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Profile image URL</span>
                <Input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                />
              </label>
              <Button type="submit" disabled={saving || uploading}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
