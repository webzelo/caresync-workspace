"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, HeartIcon, MapPinIcon, WalletIcon } from "lucide-react";
import { toast } from "sonner";
import { WishlistButton } from "@/components/public/wishlist-button";
import { useWishlist } from "@/components/public/wishlist-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getWishlist, type SavedDoctor } from "@/lib/api/wishlist";
import { getToken } from "@/lib/auth/token";

export default function SavedSpecialistsPage() {
  const router = useRouter();
  const { toggle } = useWishlist();
  const [items, setItems] = useState<SavedDoctor[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      const token = getToken();
      if (!token) {
        router.replace("/login?next=/user/wishlist");
        return;
      }
      setLoading(true);
      setError(null);
      const res = await getWishlist(page, 12);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) {
        setError(res.message || "Could not load saved specialists.");
        toast.error(res.message || "Could not load saved specialists.");
        return;
      }
      setItems(res.data);
      setTotal(res.meta?.total ?? res.data.length);
      setTotalPages(res.meta?.totalPages ?? 1);
    }
    void load();
    return () => {
      active = false;
    };
  }, [page, refreshKey, router]);

  async function handleRemove(doctorId: string) {
    const changed = await toggle(doctorId);
    if (changed) setRefreshKey((n) => n + 1);
  }

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Saved specialists</h1>
          <p className="text-sm text-muted-foreground">
            Your shortlist of verified specialists. Open a profile to view slots and book a consultation.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/specialists">Find more specialists</Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="h-56 animate-pulse bg-muted/40" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 p-6">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={() => setRefreshKey((n) => n + 1)}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <HeartIcon className="size-8 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-lg font-semibold">No saved specialists yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Tap the heart on any specialist profile to keep them here for quick access to booking.
            </p>
            <Button asChild size="sm">
              <Link href="/specialists">Browse specialists</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {total} saved {total === 1 ? "specialist" : "specialists"}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((doctor) => (
              <Card key={doctor.id} className="flex h-full flex-col">
                <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
                  <div className="min-w-0">
                    <CardTitle className="text-base leading-tight">{doctor.name}</CardTitle>
                    <CardDescription className="mt-1 text-sm">{doctor.specialization}</CardDescription>
                  </div>
                  <WishlistButton doctorId={doctor.id} />
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <WalletIcon className="size-4 text-primary" aria-hidden="true" />
                    <span>
                      <span className="font-medium text-foreground">
                        {doctor.currency} {doctor.consultationFee}
                      </span>{" "}
                      consultation
                    </span>
                  </div>
                  {doctor.location ? (
                    <div className="flex items-center gap-2">
                      <MapPinIcon className="size-4 text-primary" aria-hidden="true" />
                      <span>{doctor.location}</span>
                    </div>
                  ) : null}
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link href={`/doctors/${doctor.id}`}>
                      View slots & book
                      <ArrowRightIcon aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void handleRemove(doctor.id)}
                    aria-label={`Remove ${doctor.name} from saved specialists`}
                  >
                    Remove
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-3">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </>
      )}
    </main>
  );
}
