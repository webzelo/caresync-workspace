import { z } from "zod";
import { API_BASE } from "@/lib/api/client";
import { clearToken } from "@/lib/auth/token";
import {
  exchangeSessionForToken,
  fetchCurrentUser,
  getDashboardPath,
  getStoredToken,
  notifyAuthChanged,
  storeSessionToken,
  type SessionUser,
} from "@/lib/auth/session";

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80, "Name is too long."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
    .regex(/[a-z]/, "Password must include at least one lowercase letter."),
  role: z.enum(["USER", "OPERATOR"]),
  image: z
    .string()
    .trim()
    .url("Profile image must be a valid URL.")
    .optional()
    .or(z.literal("")),
});

export type SignUpValues = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export type SignInValues = z.infer<typeof signInSchema>;

async function readJson<T>(response: Response): Promise<T | null> {
  return (await response.json().catch(() => null)) as T | null;
}

export function getErrorMessage(value: unknown, fallback: string): string {
  if (!value || typeof value !== "object") return fallback;
  const record = value as Record<string, unknown>;
  if (typeof record.message === "string" && record.message.trim()) return record.message;
  if (typeof record.error === "string" && record.error.trim()) return record.error;
  return fallback;
}

export async function signInWithEmail(values: SignInValues): Promise<SessionUser> {
  const loginRes = await fetch(`${API_BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email: values.email, password: values.password }),
  });
  const loginBody = await readJson<Record<string, unknown>>(loginRes);
  if (!loginRes.ok) {
    throw new Error(getErrorMessage(loginBody, "Unable to sign in. Check your email and password."));
  }

  return completeSessionLogin("Login succeeded but your session token could not be issued.");
}

export async function signUpWithEmail(values: SignUpValues): Promise<SessionUser> {
  const payload = {
    name: values.name.trim(),
    email: values.email.trim(),
    password: values.password,
    role: values.role,
    ...(values.image?.trim() ? { image: values.image.trim() } : {}),
  };

  const res = await fetch(`${API_BASE}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  const body = await readJson<Record<string, unknown>>(res);
  if (!res.ok) {
    throw new Error(getErrorMessage(body, "Unable to create your account."));
  }

  return completeSessionLogin("Account created, but your session token could not be issued. Please sign in.");
}

export async function completeSessionLogin(tokenErrorMessage: string): Promise<SessionUser> {
  const token = await exchangeSessionForToken();
  if (!token) {
    throw new Error(tokenErrorMessage);
  }

  const user = await fetchCurrentUser(token);
  if (!user) {
    throw new Error("Signed in, but your profile could not be loaded. Please try again.");
  }

  storeSessionToken(token);
  notifyAuthChanged();
  return user;
}

export async function getSessionFromStoredToken(): Promise<SessionUser | null> {
  const token = getStoredToken();
  if (!token) return null;
  const user = await fetchCurrentUser(token);
  if (!user) {
    clearToken();
    notifyAuthChanged();
    return null;
  }
  return user;
}


export function getPostAuthPath(user: SessionUser): string {
  return getDashboardPath(user.role);
}

export async function beginGoogleSignIn(callbackURL: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/auth/sign-in/social`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      provider: "google",
      callbackURL,
      errorCallbackURL: `${callbackURL}?oauth=error`,
    }),
  });

  const body = await readJson<{ url?: string; redirect?: boolean; message?: string }>(res);
  if (!res.ok || !body?.url) {
    throw new Error(getErrorMessage(body, "Google sign-in is not available right now."));
  }

  window.location.assign(body.url);
}
