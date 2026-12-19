"use client";

import Link from "next/link";
import {
  CalendarDaysIcon,
  ChevronDownIcon,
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
import { cn } from "@/lib/utils";

export type AccountUser = {
  name: string;
  email?: string;
  role: "ADMIN" | "OPERATOR" | "USER";
  imageUrl?: string;
};

const roleLabels: Record<AccountUser["role"], string> = {
  ADMIN: "Admin",
  OPERATOR: "Specialist",
  USER: "Patient",
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

type AccountMenuProps = {
  user: AccountUser;
  className?: string;
};

export function AccountMenu({ user, className }: AccountMenuProps) {
  const initials = getInitials(user.name);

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
            className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground ring-1 ring-border"
            style={
              user.imageUrl
                ? { backgroundImage: `url(${user.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
                : undefined
            }
          >
            {user.imageUrl ? null : initials}
          </span>
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="text-sm font-medium">{user.name}</span>
            <Badge variant="secondary" className="mt-0.5 h-4 px-1.5 text-[0.65rem]">
              {roleLabels[user.role]}
            </Badge>
          </span>
          <ChevronDownIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Open account menu</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold">{user.name}</span>
          {user.email && <span className="text-xs font-normal text-muted-foreground">{user.email}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">
            <LayoutDashboardIcon aria-hidden="true" />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/appointments">
            <CalendarDaysIcon aria-hidden="true" />
            {user.role === "OPERATOR" ? "Schedule Queue" : "My Appointments"}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <UserRoundIcon aria-hidden="true" />
            Profile Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => toast.success("You have been signed out.")}
        >
          <LogOutIcon aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
