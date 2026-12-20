"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch, type ApiResult } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import type { PaginationMeta } from "@/lib/admin/types";

export function useAdminList<T>(path: string) {
  const router = useRouter();
  const [rows, setRows] = useState<T[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError(null);
    const res: ApiResult<T[]> = await apiFetch<T[]>(path, {}, token);
    setLoading(false);

    if (!res.success || !Array.isArray(res.data)) {
      setError(res.message || "Failed to load records");
      toast.error(res.message || "Failed to load records");
      return;
    }

    setRows(res.data);
    setMeta(res.meta);
  }, [path, router]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load, version]);

  return {
    rows,
    meta,
    loading,
    error,
    reload: () => setVersion((current) => current + 1),
  };
}
