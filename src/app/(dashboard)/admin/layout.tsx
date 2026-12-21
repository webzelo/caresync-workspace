"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  ShieldCheck,
  Stethoscope,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { signOut } from "@/lib/auth/session";

const links = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/doctors", label: "Doctor verification", icon: Stethoscope },
  { href: "/admin/users", label: "Users & roles", icon: UsersRound },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/transactions", label: "Transactions", icon: ScrollText },
  { href: "/admin/departments-clinics", label: "Departments & clinics", icon: Building },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      if (me.data?.role !== "ADMIN") {
        toast.error("Admin account required.");
        router.replace(
          me.data?.role === "OPERATOR"
            ? "/operator/dashboard"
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
    return <main className="p-6 text-sm text-muted-foreground">Checking admin session...</main>;
  }

  const nav = (
    <nav className="space-y-1" aria-label="Admin dashboard navigation">
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setSidebarOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-muted/20 lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden border-r bg-card p-4 lg:block">
        <div className="mb-6 flex items-center gap-2 px-2">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <div>
            <p className="font-semibold">CareSync Admin</p>
            <p className="text-xs text-muted-foreground">Platform control center</p>
          </div>
        </div>
        {nav}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-16 z-30 flex items-center justify-between border-b bg-card/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <div>
              <p className="text-sm font-semibold">CareSync Admin</p>
              <p className="text-xs text-muted-foreground">Healthcare operations</p>
            </div>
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
        </header>

        {sidebarOpen ? (
          <div className="border-b bg-card p-4 lg:hidden">{nav}</div>
        ) : null}

        <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
