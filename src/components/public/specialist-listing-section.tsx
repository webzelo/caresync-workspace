import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  SearchXIcon,
  StethoscopeIcon,
} from "lucide-react";
import { DoctorCard } from "@/components/public/doctor-card";
import { DoctorFilterForm } from "@/components/public/doctor-search-form";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";
import { Button } from "@/components/ui/button";
import {
  buildDoctorSearchQuery,
  type DoctorSearchFilters,
  type DoctorSearchMeta,
  type SpecialistSearchResult,
} from "@/lib/api/public-data";

type SpecialistListingSectionProps = {
  filters: DoctorSearchFilters;
  result: SpecialistSearchResult | null;
  requestFailed?: boolean;
};

function pageHref(filters: DoctorSearchFilters, page: number): string {
  const query = buildDoctorSearchQuery({ ...filters, page });
  return query ? `/specialists?${query}` : "/specialists";
}

function Pagination({
  filters,
  meta,
}: {
  filters: DoctorSearchFilters;
  meta: DoctorSearchMeta;
}) {
  if (meta.total === 0) {
    return null;
  }

  const first = (meta.page - 1) * meta.limit + 1;
  const last = Math.min(meta.page * meta.limit, meta.total);

  return (
    <nav
      aria-label="Specialist search pagination"
      className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-border/70 bg-card px-4 py-3 shadow-card sm:flex-row"
    >
      <p className="text-sm text-muted-foreground">
        Showing <span className="font-medium text-foreground">{first}</span>–
        <span className="font-medium text-foreground">{last}</span> of{" "}
        <span className="font-medium text-foreground">{meta.total}</span> specialists
      </p>

      <div className="flex items-center gap-2">
        {meta.page > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={pageHref(filters, meta.page - 1)}>
              <ArrowLeftIcon aria-hidden="true" />
              Previous
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            <ArrowLeftIcon aria-hidden="true" />
            Previous
          </Button>
        )}

        <span className="text-sm font-medium text-muted-foreground">
          Page {meta.page} of {meta.totalPages}
        </span>

        {meta.page < meta.totalPages ? (
          <Button asChild variant="outline" size="sm">
            <Link href={pageHref(filters, meta.page + 1)}>
              Next
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Next
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        )}
      </div>
    </nav>
  );
}

export function SpecialistListingSection({
  filters,
  result,
  requestFailed = false,
}: SpecialistListingSectionProps) {
  const unavailable = requestFailed || !result?.available;
  const doctors = result?.doctors ?? [];

  return (
    <section
      id="specialists-list"
      aria-labelledby="specialists-list-heading"
      className="py-[var(--section-space)]"
    >
      <PageContainer>
        <SectionHeader
          id="specialists-list-heading"
          eyebrow="Verified CareSync network"
          title="Find a specialist"
          description="Filter approved doctors by department, location, fee, and availability of consultation slots."
        />

        <div className="mt-8">
          <DoctorFilterForm
            key={buildDoctorSearchQuery(filters)}
            initialFilters={filters}
            showFeeRange
            showSort
            idPrefix="specialist-filters"
          />
        </div>

        <div className="mt-8">
          {unavailable ? (
            <ErrorState
              title="Could not load specialists"
              description="The specialist directory is temporarily unavailable. Please try again shortly."
            />
          ) : doctors.length === 0 ? (
            <EmptyState
              icon={<SearchXIcon className="size-6" aria-hidden="true" />}
              title="No specialists match these filters"
              description="Try removing a filter or widening the fee range to see more approved doctors."
              action={
                <Button asChild variant="outline">
                  <Link href="/specialists">Clear all filters</Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>

        {!unavailable && result?.meta ? (
          <Pagination filters={filters} meta={result.meta} />
        ) : null}

        {!unavailable && doctors.length > 0 ? (
          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <StethoscopeIcon aria-hidden="true" className="size-3.5 text-primary" />
            Every profile is reviewed by CareSync before it appears in search results.
          </p>
        ) : null}
      </PageContainer>
    </section>
  );
}
