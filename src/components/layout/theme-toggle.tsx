"use client";

import { useSyncExternalStore } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function subscribeToNothing() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

type ThemeToggleProps = {
  className?: string;
};

export function ThemeToggle({ className }: ThemeToggleProps) {
  const mounted = useSyncExternalStore(subscribeToNothing, getClientSnapshot, getServerSnapshot);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const current = mounted ? (theme ?? "system") : "system";
  const isDark = mounted && resolvedTheme === "dark";

  function cycleTheme() {
    if (current === "light") setTheme("dark");
    else if (current === "dark") setTheme("system");
    else setTheme("light");
  }

  const label =
    current === "light"
      ? "Theme: light. Switch to dark"
      : current === "dark"
        ? "Theme: dark. Switch to system"
        : "Theme: system. Switch to light";

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={cycleTheme}
      className={cn("size-9 shrink-0", className)}
      aria-label={label}
      title={label}
    >
      {!mounted ? (
        <SunIcon className="size-4" aria-hidden="true" />
      ) : current === "system" ? (
        <MonitorIcon className="size-4" aria-hidden="true" />
      ) : isDark ? (
        <MoonIcon className="size-4" aria-hidden="true" />
      ) : (
        <SunIcon className="size-4" aria-hidden="true" />
      )}
      <span className="sr-only">{label}</span>
    </Button>
  );
}
