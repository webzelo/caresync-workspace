"use client";

import { useState } from "react";
import { HeartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useWishlist } from "./wishlist-provider";

type WishlistButtonProps = {
  doctorId: string;
  showLabel?: boolean;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
};

export function WishlistButton({ doctorId, showLabel = false, className, size = "icon" }: WishlistButtonProps) {
  const { isSaved, toggle, loading } = useWishlist();
  const [busy, setBusy] = useState(false);
  const saved = isSaved(doctorId);
  const label = saved ? "Remove from saved specialists" : "Save specialist";

  async function onClick() {
    if (busy) return;
    setBusy(true);
    try {
      await toggle(doctorId);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      onClick={() => void onClick()}
      disabled={busy || loading}
      aria-label={label}
      aria-pressed={saved}
      title={label}
      className={cn(
        saved && "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300",
        className,
      )}
    >
      <HeartIcon className={cn("size-4", saved && "fill-current")} aria-hidden="true" />
      {showLabel ? <span>{saved ? "Saved" : "Save specialist"}</span> : null}
      <span className="sr-only">{label}</span>
    </Button>
  );
}
