"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthUser } from "@/hooks/use-auth-user";
import { getWishlist, removeSpecialist, saveSpecialist } from "@/lib/api/wishlist";

type WishlistContextValue = {
  savedIds: ReadonlySet<string>;
  loading: boolean;
  isSaved: (doctorId: string) => boolean;
  toggle: (doctorId: string) => Promise<boolean>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);
const EMPTY_SET: ReadonlySet<string> = new Set();

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuthUser();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const canSave = user?.role === "USER";
  const effectiveSavedIds = canSave ? savedIds : EMPTY_SET;
  const effectiveLoading = canSave && loading;

  useEffect(() => {
    if (authLoading || !canSave) return;
    let active = true;
    getWishlist(1, 50)
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          setSavedIds(new Set(res.data.map((d) => d.id)));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, canSave]);

  const isSaved = useCallback((doctorId: string) => effectiveSavedIds.has(doctorId), [effectiveSavedIds]);

  const toggle = useCallback(
    async (doctorId: string): Promise<boolean> => {
      if (authLoading) return false;
      if (!user) {
        toast.info("Sign in as a patient to save specialists.", {
          action: {
            label: "Sign in",
            onClick: () => router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`),
          },
        });
        return false;
      }
      if (!canSave) {
        toast.error("Only patient accounts can save specialists.");
        return false;
      }

      const currentlySaved = savedIds.has(doctorId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (currentlySaved) next.delete(doctorId);
        else next.add(doctorId);
        return next;
      });

      const res = currentlySaved ? await removeSpecialist(doctorId) : await saveSpecialist(doctorId);
      if (!res.success) {
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (currentlySaved) next.add(doctorId);
          else next.delete(doctorId);
          return next;
        });
        if (res.status === 401) toast.error("Your session expired. Please sign in again.");
        else toast.error(res.message || "Could not update saved specialists.");
        return false;
      }

      toast.success(currentlySaved ? "Removed from saved specialists" : "Saved to your specialists");
      return true;
    },
    [authLoading, canSave, router, savedIds, user],
  );

  const value = useMemo(
    () => ({ savedIds: effectiveSavedIds, loading: effectiveLoading, isSaved, toggle }),
    [effectiveSavedIds, effectiveLoading, isSaved, toggle],
  );
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
