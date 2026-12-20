
"use client";

import { useEffect, useState } from "react";
import { LayoutGridIcon, RefreshCwIcon } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { Reveal } from "@/components/motion/reveal";
import { DepartmentCard } from "@/components/public/department-card";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";

import {
  getPublicDepartmentCards,
  type PublicDepartment,
} from "@/lib/api/public-data";

type LoadState = "loading" | "ready" | "error";

export function DepartmentCardsSection() {
  const [departments, setDepartments] = useState<PublicDepartment[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getPublicDepartmentCards(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        setDepartments(result.departments);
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
      id="departments"
      aria-labelledby="departments-heading"
      className="border-y border-border/70 bg-card py-[var(--section-space)]"
    >
      <PageContainer>
        <Reveal>
          <SectionHeader
            id="departments-heading"
            eyebrow="Medical departments"
            title="Find care across medical specialties"
            description="Explore our medical departments and discover verified specialists for your healthcare needs."
          />
        </Reveal>

        <div className="mt-8">
          {loadState === "loading" && (
            <LoadingState
              title="Loading medical departments"
              description="Fetching available specialties and verified specialist counts..."
            />
          )}

          {loadState === "error" && (
            <ErrorState
              title="Unable to load medical departments"
              description="We couldn't retrieve department information. Please check your connection and try again."
              onRetry={handleRetry}
            />
          )}

          {loadState === "ready" && departments.length === 0 && (
            <EmptyState
              icon={
                <LayoutGridIcon
                  className="size-6"
                  aria-hidden="true"
                />
              }
              title="No departments available yet"
              description="Medical departments will appear here once the CareSync directory is published."
            />
          )}

          {loadState === "ready" && departments.length > 0 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {departments.map((department, index) => (
                  <Reveal
                    key={department._id}
                    delay={index * 0.06}
                    className="h-full"
                  >
                    <DepartmentCard department={department} />
                  </Reveal>
                ))}
              </div>

              <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <RefreshCwIcon
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                Department information is updated from CareSync.
              </p>
            </>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
