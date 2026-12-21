import { API_BASE } from "@/lib/api/client";
import { clearToken, getToken, setToken } from "@/lib/auth/token";

export type UserRole = "ADMIN" | "OPERATOR" | "USER";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  profileImageUrl: string | null;
  role: UserRole;
  isActive: boolean;
};

export const AUTH_CHANGED_EVENT = "caresync:auth-changed";

const ROLE_ROUTE_PREFIX: Record<UserRole, string> = {
  ADMIN: "/admin",
  OPERATOR: "/operator",
  USER: "/user",
};

export function getRoleLabel(role: UserRole): string {
  if (role === "ADMIN") return "Admin";
  if (role === "OPERATOR") return "Doctor / Operator";
  return "Patient";
}

export function getDashboardPath(role: UserRole): string {
  return `${ROLE_ROUTE_PREFIX[role]}/dashboard`;
}

export function getAppointmentsPath(role: UserRole): string {
  if (role === "OPERATOR") return "/operator/queue";
  if (role === "ADMIN") return "/admin/appointments";
  return "/user/appointments";
}

export function getProfilePath(role: UserRole): string {
  return `${ROLE_ROUTE_PREFIX[role]}/profile`;
}

export function notifyAuthChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  }
}

function isRole(value: unknown): value is UserRole {
  return value === "ADMIN" || value === "OPERATOR" || value === "USER";
}

export function normalizeSessionUser(value: unknown): SessionUser | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== "string" || typeof record.email !== "string" || !isRole(record.role)) {
    return null;
  }
  return {
    id: record.id,
    name: typeof record.name === "string" && record.name.trim() ? record.name : record.email,
    email: record.email,
    image: typeof record.image === "string" ? record.image : null,
    profileImageUrl: typeof record.profileImageUrl === "string" ? record.profileImageUrl : null,
    role: record.role,
    isActive: typeof record.isActive === "boolean" ? record.isActive : true,
  };
}

export async function fetchCurrentUser(token: string): Promise<SessionUser | null> {
  const res = await fetch(`${API_BASE}/api/v1/me`, {
    headers: { authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const body = (await res.json().catch(() => null)) as { data?: unknown } | null;
  if (!res.ok) return null;
  return normalizeSessionUser(body?.data);
}

export async function exchangeSessionForToken(): Promise<string | null> {
  const res = await fetch(`${API_BASE}/api/auth/token`, {
    credentials: "include",
    cache: "no-store",
  });
  const body = (await res.json().catch(() => null)) as { token?: string } | null;
  if (!res.ok || !body?.token) return null;
  return body.token;
}

export function storeSessionToken(token: string): void {
  setToken(token);
}

export async function signOut(): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/auth/sign-out`, {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
  } catch {
    // Local sign-out still proceeds so the UI is never stuck.
  } finally {
    clearToken();
    notifyAuthChanged();
  }
}

export function getStoredToken(): string | null {
  return getToken();
}

