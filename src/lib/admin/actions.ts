import { toast } from "sonner";
import { apiFetch, type ApiResult } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

export async function adminMutation<T>(
  path: string,
  init: RequestInit,
  successMessage: string,
): Promise<ApiResult<T> | null> {
  const token = getToken();
  if (!token) {
    toast.error("Your session has expired. Please sign in again.");
    return null;
  }

  const res = await apiFetch<T>(path, init, token);
  if (!res.success) {
    toast.error(res.message || "Request failed");
    return null;
  }

  toast.success(successMessage || res.message);
  return res;
}

export function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
}
