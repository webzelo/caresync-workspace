import { apiFetch, type ApiResult } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

export type SavedDoctor = {
  id: string;
  name: string;
  specialization: string;
  consultationFee: number;
  currency: string;
  location?: string;
  imageUrl?: string | null;
  profileUrl: string;
  verified: boolean;
  savedAt: string;
};

export type SaveResult = { saved: boolean; created?: boolean };

export async function getWishlist(page = 1, limit = 20): Promise<ApiResult<SavedDoctor[]>> {
  const token = getToken();
  if (!token) return { success: false, message: "Sign in to view saved specialists", status: 401 };
  return apiFetch<SavedDoctor[]>(`/api/v1/wishlist?page=${page}&limit=${limit}`, {}, token);
}

export async function saveSpecialist(doctorId: string): Promise<ApiResult<SaveResult>> {
  const token = getToken();
  if (!token) return { success: false, message: "Sign in to save specialists", status: 401 };
  return apiFetch<SaveResult>(`/api/v1/wishlist/${doctorId}`, { method: "POST" }, token);
}

export async function removeSpecialist(doctorId: string): Promise<ApiResult<SaveResult>> {
  const token = getToken();
  if (!token) return { success: false, message: "Sign in to update saved specialists", status: 401 };
  return apiFetch<SaveResult>(`/api/v1/wishlist/${doctorId}`, { method: "DELETE" }, token);
}
