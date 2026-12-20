"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";
import { formatDateTime } from "@/lib/operator/helpers";
import type { OperatorReviews } from "@/lib/operator/types";

export default function OperatorFeedbackPage() {
  const router = useRouter();
  const [data, setData] = useState<OperatorReviews | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    (async () => {
      const res = await apiFetch<OperatorReviews>("/api/v1/operator/reviews", {}, token);
      if (!active) return;
      setLoading(false);
      if (!res.success || !res.data) {
        setError(res.message || "Failed to load feedback");
        toast.error(res.message || "Failed to load feedback");
        return;
      }
      setData(res.data);
    })();
    return () => { active = false; };
  }, [router]);

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Patient feedback</h1>
        <p className="text-sm text-muted-foreground">Reviews submitted for your consultations.</p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading feedback...</p>
      ) : error ? (
        <Card><CardContent className="p-6 text-sm text-destructive">{error}</CardContent></Card>
      ) : !data ? null : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="pb-2"><CardDescription>Average rating</CardDescription><CardTitle className="flex items-center gap-2 text-2xl"><Star className="h-5 w-5 fill-amber-400 text-amber-400" />{data.summary.averageRating ?? "—"}</CardTitle></CardHeader>
              <CardContent><p className="text-xs text-muted-foreground">Based on visible reviews</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardDescription>Total reviews</CardDescription><CardTitle className="text-2xl">{data.summary.total}</CardTitle></CardHeader>
              <CardContent><p className="text-xs text-muted-foreground">From patients you consulted</p></CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Recent reviews</CardTitle><CardDescription>Most recent first.</CardDescription></CardHeader>
            <CardContent className="space-y-2">
              {data.reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reviews yet.</p>
              ) : data.reviews.map((review) => (
                <div key={review._id} className="rounded-md border p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">{review.rating} / 5 {review.isVisible ? "" : "(hidden)"}</span>
                    <span className="text-muted-foreground">{formatDateTime(review.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-muted-foreground">{review.comment || "No comment provided."}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}
