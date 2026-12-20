"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { API_BASE } from "@/lib/api/client";
import { setToken } from "@/lib/auth/token";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@caresync.com");
  const [password, setPassword] = useState("Admin@1234");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const loginRes = await fetch(`${API_BASE}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const loginBody = await loginRes.json().catch(() => null);
      if (!loginRes.ok) {
        toast.error((loginBody as { message?: string } | null)?.message ?? "Login failed");
        return;
      }

      // exchange session cookie for JWT (Better Auth JWT plugin)
      const tokenRes = await fetch(`${API_BASE}/api/auth/token`, { credentials: "include" });
      const tokenBody = (await tokenRes.json().catch(() => null)) as { token?: string } | null;
      if (!tokenRes.ok || !tokenBody?.token) {
        toast.error("Login succeeded but token could not be issued.");
        return;
      }
      setToken(tokenBody.token);

      // fetch profile to route by role
      const meRes = await fetch(`${API_BASE}/api/v1/me`, { headers: { authorization: `Bearer ${tokenBody.token}` } });
      const meBody = (await meRes.json().catch(() => null)) as { data?: { role?: string } } | null;
      const role = meBody?.data?.role;
      toast.success("Signed in");
      if (role === "ADMIN") router.push("/admin/dashboard");
      else if (role === "OPERATOR") router.push("/operator/dashboard");
      else router.push("/user/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>Use your CareSync account to manage your dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="email">Email</label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="password">Password</label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
            <p className="text-xs text-muted-foreground">Demo admin: admin@caresync.com / Admin@1234</p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

