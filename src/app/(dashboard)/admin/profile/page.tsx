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
  name: string;
  email: string;
  role: string;
  image?: string | null;
  profileImageUrl?: string | null;
  phone?: string | null;
};

export default function AdminProfilePage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", image: "" });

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
        toast.error(res.message || "Failed to load profile.");
        return;
      }
      setMe(res.data);
      setForm({
        name: res.data.name ?? "",
        phone: (res.data.phone as string) ?? "",
        image: res.data.image ?? res.data.profileImageUrl ?? "",
      });
    })();

    return () => {
      active = false;
    };
  }, [router]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = getToken();
    if (!token) return;
    setSaving(true);
    const res = await apiFetch<Me>(
      "/api/v1/me",
      {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name,
          image: form.image,
          profileImageUrl: form.image,
          phone: form.phone,
        }),
      },
      token,
    );
    setSaving(false);
    if (!res.success || !res.data) {
      toast.error(res.message || "Could not save profile.");
      return;
    }
    setMe(res.data);
    toast.success("Profile updated.");
  }

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Profile settings</h1>
        <p className="text-sm text-muted-foreground">Manage your CareSync admin account details.</p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading profile...</p>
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
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Full name</span>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Phone</span>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Profile image URL</span>
                <Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
              </label>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
