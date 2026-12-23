export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type ApiResult<T> = {
  success: boolean;
  message: string;
  data?: T;
  error?: unknown;
  meta?: { page?: number; limit?: number; total?: number; totalPages?: number };
  status?: number;
};

export async function apiFetch<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, cache: "no-store" });
  const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
  if (!json) {
    return { success: false, message: `Request failed (${res.status})`, status: res.status };
  }
  if (!res.ok || json.success === false) {
    return { ...json, success: false, message: json.message || `Request failed (${res.status})`, status: res.status };
  }
  return { ...json, status: res.status };
}
