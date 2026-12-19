import { ShieldCheckIcon } from "lucide-react";
import { DoctorSearchForm } from "@/components/public/doctor-search-form";
import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";

export function DoctorSearchSection() {
  return (
    <section
      id="doctor-search"
      aria-labelledby="doctor-search-heading"
      className="border-b border-border/70 bg-secondary/30 py-[var(--section-space)]"
    >
      <PageContainer>
        <Reveal>
          <SectionHeader
            id="doctor-search-heading"
            eyebrow="Doctor & city search"
            title="Find the right specialist near you"
            description="Search by doctor name, choose a department, and narrow results by city to find care that fits your needs."
          />
        </Reveal>

        <Reveal delay={0.08} className="mt-8">
          <DoctorSearchForm />
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheckIcon aria-hidden="true" className="size-3.5 text-primary" />
            Search results are limited to verified CareSync operator profiles.
          </p>
        </Reveal>
      </PageContainer>
    </section>
  );
}
