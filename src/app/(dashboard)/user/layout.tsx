"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/auth/token";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/user/dashboard", label: "Overview" },
  { href: "/user/appointments", label: "Appointments" },
  { href: "/user/payments", label: "Payments" },
  { href: "/user/profile", label: "Profile" },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div>
          <h2 className="text-lg font-semibold">Patient dashboard</h2>
          <p className="text-sm text-muted-foreground">Manage appointments, payments, and your profile.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-md px-3 py-2 text-sm ${pathname === l.href || pathname.startsWith(l.href + "/") ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
              {l.label}
            </Link>
          ))}
          <Button variant="outline" size="sm" onClick={() => { clearToken(); router.push("/login"); }}>Sign out</Button>
        </div>
      </div>
      {children}
    </div>
  );
}
