"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearToken, getToken } from "@/lib/auth/token";
import { fetchCurrentUser, getAppointmentsPath, getDashboardPath, getProfilePath } from "@/lib/auth/session";

type Target = "dashboard" | "appointments" | "profile";

const fallbackByTarget: Record<Target, string> = {
  dashboard: "/login",
  appointments: "/login",
  profile: "/login",
};

function resolvePath(target: Target, role: "ADMIN" | "OPERATOR" | "USER") {
  if (target === "appointments") return getAppointmentsPath(role);
  if (target === "profile") return getProfilePath(role);
  return getDashboardPath(role);
}

export function RoleRedirectPage({ target }: { target: Target }) {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    (async () => {
      const user = await fetchCurrentUser(token);
      if (!active) return;
      if (!user) {
        clearToken();
        router.replace(fallbackByTarget[target]);
        return;
      }
      router.replace(resolvePath(target, user.role));
    })();

    return () => {
      active = false;
    };
  }, [router, target]);

  return <main className="p-6 text-sm text-muted-foreground">Redirecting...</main>;
}
