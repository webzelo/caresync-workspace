"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dashboardNavItems } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { AuthActions } from "./auth-actions";
import { AccountMenu } from "./account-menu";
import { Logo } from "./logo";
import type { SessionUser } from "@/lib/auth/session";

type DashboardLayoutProps = {
  children: ReactNode;
  user?: SessionUser;
  title?: string;
  description?: string;
};

export function DashboardLayout({
  children,
  user,
  title,
  description,
}: DashboardLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur sm:px-6 lg:pl-72">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open dashboard navigation"
          onClick={() => setSidebarOpen(true)}
        >
          <MenuIcon className="size-5" aria-hidden="true" />
        </Button>
        <Logo compact />
        <div className="ml-auto">
          {user ? <AccountMenu user={user} /> : <AuthActions className="hidden sm:flex" />}
        </div>
      </header>

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close dashboard navigation"
          className="fixed inset-0 z-40 bg-foreground/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Dashboard navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border/70 bg-card p-5 shadow-float transition-transform lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between">
          <Logo compact />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            aria-label="Close dashboard navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <XIcon className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {dashboardNavItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <span
                key={item.label}
                aria-disabled="true"
                title="Available when this dashboard area is implemented"
                className={cn(
                  "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground",
                  active && "bg-primary/10 text-primary",
                )}
              >
                {item.label}
              </span>
            );
          })}
        </nav>

        <p className="rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">
          Dashboard areas unlock as their features are implemented.
        </p>
      </aside>

      <main className="lg:pl-72">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {(title || description) && (
            <div className="mb-8">
              {title && (
                <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
              )}
              {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
