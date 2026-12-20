
"use client";

import { useEffect, useState } from "react";
import {
  Building2Icon,
  CalendarCheckIcon,
  StarIcon,
  UserRoundCheckIcon,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState } from "@/components/feedback/loading-state";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";

import {
  getPublicStatistics,
  type PublicStatistics,
} from "@/lib/api/public-data";

type LoadState = "loading" | "ready" | "error";

const numberFormatter = new Intl.NumberFormat("en");

function formatCount(value: number): string {
  return numberFormatter.format(value);
}

function MetricCard({
  icon,
  value,
  label,
  description,
  index,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  description: string;
  index: number;
}) {
  return (
    <Reveal delay={index * 0.07} className="h-full">
      <Card className="group h-full border-border/70 bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-float">
        <CardContent className="flex h-full flex-col items-center p-6 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
            {icon}
          </span>

          <p className="mt-5 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            {value}
          </p>

          <h3 className="mt-2 text-sm font-semibold text-foreground">
            {label}
          </h3>

          <p className="mt-2 max-w-52 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        </CardContent>
      </Card>
    </Reveal>
  );
}

export function TrustMetricsSection() {
  const [statistics, setStatistics] =
    useState<PublicStatistics | null>(null);

  const [loadState, setLoadState] =
    useState<LoadState>("loading");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getPublicStatistics(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        setStatistics(result.statistics);
        setLoadState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadState("error");
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  function handleRetry() {
    setLoadState("loading");
    setReloadKey((key) => key + 1);
  }

  return (
    <section
      id="trust-metrics"
      aria-labelledby="trust-metrics-heading"
      className="border-y border-border/70 bg-secondary/30 py-[var(--section-space)]"
    >
      <PageContainer>
        <Reveal>
          <SectionHeader
            id="trust-metrics-heading"
            eyebrow="CareSync by the numbers"
            title="Building confidence through better healthcare access"
            description="Explore real platform activity and patient feedback from the CareSync healthcare network."
            align="center"
          />
        </Reveal>

        <div className="mt-10">
          {loadState === "loading" && (
            <LoadingState
              title="Loading CareSync statistics"
              description="Fetching the latest verified platform information..."
            />
          )}

          {loadState === "error" && (
            <ErrorState
              title="Statistics are temporarily unavailable"
              description="We couldn't retrieve the latest CareSync statistics. Please try again."
              onRetry={handleRetry}
            />
          )}

          {loadState === "ready" && !statistics && (
            <EmptyState
              title="Platform statistics are coming soon"
              description="CareSync activity metrics will appear here once the platform publishes them."
            />
          )}

          {loadState === "ready" && statistics && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                index={0}
                icon={
                  <UserRoundCheckIcon
                    className="size-6"
                    aria-hidden="true"
                  />
                }
                value={formatCount(statistics.verifiedSpecialists)}
                label="Verified specialists"
                description="Active specialists with approved credentials and verification badges."
              />

              <MetricCard
                index={1}
                icon={
                  <Building2Icon
                    className="size-6"
                    aria-hidden="true"
                  />
                }
                value={formatCount(statistics.activeClinics)}
                label="Active clinics"
                description="Healthcare facilities currently active on CareSync."
              />

              <MetricCard
                index={2}
                icon={
                  <CalendarCheckIcon
                    className="size-6"
                    aria-hidden="true"
                  />
                }
                value={formatCount(statistics.completedConsultations)}
                label="Completed consultations"
                description="Appointments recorded as completed in the platform."
              />

              <MetricCard
                index={3}
                icon={
                  <StarIcon
                    className="size-6"
                    aria-hidden="true"
                  />
                }
                value={
                  statistics.averagePatientRating !== null
                    ? `${statistics.averagePatientRating.toFixed(1)}/5`
                    : "—"
                }
                label="Patient rating"
                description={
                  statistics.publishedReviews > 0
                    ? `Based on ${formatCount(statistics.publishedReviews)} eligible published patient reviews.`
                    : "Patient ratings will appear when eligible reviews are published."
                }
              />
            </div>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
