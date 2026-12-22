"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarDaysIcon,
  ChevronDownIcon,
  HeartIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  UserRoundIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getAppointmentsPath,
  getDashboardPath,
  getProfilePath,
  getRoleLabel,
  signOut,
  type SessionUser,
} from "@/lib/auth/session";
import { cn } from "@/lib/utils";

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "C"
  );
}

type AccountMenuProps = {
  user: SessionUser;
  className?: string;
  onNavigate?: () => void;
};

export function AccountMenu({ user, className, onNavigate }: AccountMenuProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const initials = getInitials(user.name);
  const imageUrl = user.image ?? user.profileImageUrl ?? undefined;

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    await signOut();
    toast.success("You have been signed out.");
    onNavigate?.();
    router.push("/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn("h-auto gap-2 rounded-xl px-2 py-1.5", className)}
        >
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary text-xs font-semibold text-secondary-foreground ring-1 ring-border"
            style={
              imageUrl
                ? { backgroundImage: `url(${imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
                : undefined
            }
          >
            {imageUrl ? null : initials}
          </span>
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="max-w-36 truncate text-sm font-medium">{user.name}</span>
            <Badge variant="secondary" className="mt-0.5 h-4 px-1.5 text-[0.65rem]">
              {getRoleLabel(user.role)}
            </Badge>
          </span>
          <ChevronDownIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Open account menu</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold">{user.name}</span>
            <Badge variant="secondary">{getRoleLabel(user.role)}</Badge>
          </div>
          <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={getDashboardPath(user.role)} onClick={onNavigate}>
            <LayoutDashboardIcon aria-hidden="true" />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={getAppointmentsPath(user.role)} onClick={onNavigate}>
            <CalendarDaysIcon aria-hidden="true" />
            {user.role === "OPERATOR" ? "Schedule Queue" : "My Appointments"}
          </Link>
        </DropdownMenuItem>
        {user.role === "USER" ? (
          <DropdownMenuItem asChild>
            <Link href="/user/wishlist" onClick={onNavigate}>
              <HeartIcon aria-hidden="true" />
              Saved Specialists
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem asChild>
          <Link href={getProfilePath(user.role)} onClick={onNavigate}>
            <UserRoundIcon aria-hidden="true" />
            Profile Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={signingOut}
          onSelect={(event) => {
            event.preventDefault();
            void handleSignOut();
          }}
        >
          <LogOutIcon aria-hidden="true" />
          {signingOut ? "Signing out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

