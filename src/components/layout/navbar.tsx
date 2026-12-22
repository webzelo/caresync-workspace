"use client";

import Link from "next/link";
import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { publicNavItems } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuthUser } from "@/hooks/use-auth-user";
import { AuthActions } from "./auth-actions";
import { AccountMenu } from "./account-menu";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, loading } = useAuthUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {publicNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden min-w-45 items-center justify-end gap-2 md:flex">
          <ThemeToggle />
          {loading ? (
            <div className="h-9 w-36 animate-pulse rounded-xl bg-muted" aria-label="Loading account" />
          ) : user ? (
            <AccountMenu user={user} />
          ) : (
            <AuthActions />
          )}
        </div>

        <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
            >
              <MenuIcon className="size-5" aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent className="top-0 left-0 flex h-dvh max-h-dvh w-[min(88vw,22rem)] translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-r p-0 sm:max-w-none">
            <DialogHeader className="border-b p-5 text-left">
              <Logo />
              <DialogTitle className="sr-only">CareSync navigation</DialogTitle>
              <DialogDescription className="sr-only">
                Choose a section or sign in to your account.
              </DialogDescription>
            </DialogHeader>

            <nav aria-label="Mobile" className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
              {publicNavItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </div>
              {loading ? (
                <div className="h-10 w-full animate-pulse rounded-xl bg-muted" aria-label="Loading account" />
              ) : user ? (
                <AccountMenu user={user} className="w-full justify-start" onNavigate={() => setMobileOpen(false)} />
              ) : (
                <AuthActions className="flex-col items-stretch" onNavigate={() => setMobileOpen(false)} />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}

