"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { signOut } from "@/lib/auth/session";

const links = [
  { href: "/user/dashboard", label: "Overview" },
  { href: "/user/appointments", label: "Appointments" },
  { href: "/user/payments", label: "Payments" },
  { href: "/user/profile", label: "Profile" },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    let active = true;
    (async () => {
      const me = await apiFetch<{ role?: string }>("/api/v1/me", {}, token);
      if (!active) return;
      if (!me.success) {
        await signOut();
        router.replace("/login");
        return;
      }
      if (me.data?.role !== "USER") {
        toast.error("Patient account required.");
        router.replace(me.data?.role === "ADMIN" ? "/admin/dashboard" : me.data?.role === "OPERATOR" ? "/operator/dashboard" : "/login");
        return;
      }
      setReady(true);
    })();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  }

  if (!ready) {
    return <main className="p-6 text-sm text-muted-foreground">Checking session...</main>;
  }

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div>
          <h2 className="text-lg font-semibold">Patient dashboard</h2>
          <p className="text-sm text-muted-foreground">Manage appointments, payments, and your profile.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-md px-3 py-2 text-sm ${pathname === l.href || pathname.startsWith(l.href + "/") ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              {l.label}
            </Link>
          ))}
          <Button variant="outline" size="sm" onClick={() => void handleSignOut()}>
            Sign out
          </Button>
        </div>
      </div>
      {children}
    </div>
  );
}

