"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, CalendarDays, LayoutDashboard, LogOut, Settings, Star, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { signOut } from "@/lib/auth/session";

const links = [
  { href: "/operator/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/operator/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/operator/queue", label: "Patient queue", icon: Users },
  { href: "/operator/analytics", label: "Earnings & stats", icon: BarChart3 },
  { href: "/operator/feedback", label: "Feedback", icon: Star },
  { href: "/operator/slots", label: "Slots", icon: CalendarDays },
  { href: "/operator/profile", label: "Profile", icon: Settings },
];

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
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
      if (me.data?.role !== "OPERATOR") {
        toast.error("Doctor/operator account required.");
        router.replace(
          me.data?.role === "ADMIN"
            ? "/admin/dashboard"
            : me.data?.role === "USER"
              ? "/user/dashboard"
              : "/login",
        );
        return;
      }
      setReady(true);
    })();
    return () => { active = false; };
  }, [router]);

  if (!ready) {
    return <main className="mx-auto max-w-6xl p-6 text-sm text-muted-foreground">Checking session...</main>;
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      <div className="mb-6 rounded-xl border bg-card p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Operator dashboard</h2>
            <p className="text-sm text-muted-foreground">Manage your schedule, patients, and consultations.</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void (async () => {
                await signOut();
                toast.success("Signed out");
                router.push("/login");
                router.refresh();
              })();
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>
        <nav className="flex flex-wrap gap-2" aria-label="Operator dashboard navigation">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      {children}
    </div>
  );
}
