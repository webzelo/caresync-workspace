import { SparklesIcon } from "lucide-react";
import { AssistantCta } from "@/components/public/assistant-cta";
import { DepartmentCardsSection } from "@/components/public/department-cards-section";
import { DoctorSearchSection } from "@/components/public/doctor-search-section";
import { FeaturedDoctorsSection } from "@/components/public/featured-doctors-section";
import { HeroSection } from "@/components/public/hero-section";
import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { TrustMetricsSection } from "@/components/public/trust-metrics-section";
import { TestimonialsSection } from "@/components/public/testimonials-section";

import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <>
      <HeroSection />
      <DoctorSearchSection />

      <FeaturedDoctorsSection />

      <DepartmentCardsSection />

      <TrustMetricsSection />

      <TestimonialsSection />

      <section
        id="ai-assistant"
        aria-labelledby="ai-assistant-heading"
        className="border-t border-border/70 bg-card py-[var(--section-space)]"
      >
        <PageContainer>
          <Reveal>
            <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-secondary/70 via-card to-accent/25 shadow-card">
              <CardContent className="flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12">
                <div className="max-w-2xl">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
                    <SparklesIcon className="size-5" aria-hidden="true" />
                  </span>
                  <h2
                    id="ai-assistant-heading"
                    className="mt-4 font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
                  >
                    AI Health Assistant
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Describe your symptoms in plain language and receive guided triage, department suggestions, and
                    relevant specialist recommendations.
                  </p>
                  <p className="mt-4 rounded-lg bg-accent/40 px-3 py-2 text-xs leading-5 text-accent-foreground">
                    Safety: AI guidance is informational and does not replace professional diagnosis or emergency care.
                  </p>
                </div>
                <AssistantCta />
              </CardContent>
            </Card>
          </Reveal>
        </PageContainer>
      </section>
    </>
  );
}
