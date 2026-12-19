"use client";

import { useEffect, useState } from "react";
import { StethoscopeIcon } from "lucide-react";
import { DoctorCard } from "@/components/public/doctor-card";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";
import { getFeaturedDoctors, type FeaturedDoctor } from "@/lib/api/public-data";

type LoadState = "loading" | "ready" | "error";

export function FeaturedDoctorsSection() {
  const [doctors, setDoctors] = useState<FeaturedDoctor[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getFeaturedDoctors(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }

        setDoctors(result.doctors);
        setLoadState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadState("error");
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  return (
    <section
      id="specialists"
      aria-labelledby="specialists-heading"
      className="py-[var(--section-space)]"
    >
      <PageContainer>
        <Reveal>
          <SectionHeader
            id="specialists-heading"
            eyebrow="Featured verified doctors"
            description="Meet specialists whose credentials, experience, and consultation fees are clearly presented before you book."
            title="Care from specialists you can verify"
          />
        </Reveal>

        <div className="mt-8">
          {loadState === "loading" && (
            <LoadingState
              title="Loading verified specialists"
              description="Fetching the latest approved doctor profiles…"
            />
          )}

          {loadState === "error" && (
            <ErrorState
              title="Could not load featured doctors"
              description="Please try again in a moment. Existing appointments are unaffected."
              onRetry={() => {
                setLoadState("loading");
                setReloadKey((key) => key + 1);
              }}
            />
          )}

          {loadState === "ready" && doctors.length === 0 && (
            <EmptyState
              icon={<StethoscopeIcon className="size-6" aria-hidden="true" />}
              title="No featured specialists yet"
              description="Approved doctor profiles will appear here as CareSync operators complete verification."
            />
          )}

          {loadState === "ready" && doctors.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor, index) => (
                <Reveal key={doctor.id} delay={index * 0.06} className="h-full">
                  <DoctorCard doctor={doctor} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
