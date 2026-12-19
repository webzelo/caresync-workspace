import Link from "next/link";
import { ArrowRightIcon, ShieldCheckIcon } from "lucide-react";
import { AssistantCta } from "@/components/public/assistant-cta";
import { SpecialistSearch } from "@/components/public/specialist-search";
import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";
import { Button } from "@/components/ui/button";

const trustMetrics = [
  { value: "10,000+", label: "consultations coordinated" },
  { value: "98.4%", label: "patient satisfaction" },
  { value: "24/7", label: "guided support access" },
];

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-secondary/50 via-background to-background py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 size-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 size-80 rounded-full bg-accent/20 blur-3xl"
      />

      <PageContainer>
        <Reveal trigger="mount" className="mx-auto max-w-3xl text-center">
          <SectionHeader
            id="hero-heading"
            headingLevel={1}
            align="center"
            eyebrow={
              <>
                <ShieldCheckIcon aria-hidden="true" />
                Verified specialist network
              </>
            }
            title="Trusted specialist care, arranged with confidence"
            description="CareSync brings verified doctors, transparent fees, and simple appointment booking into one calm, secure healthcare workspace."
            action={
              <div className="mt-5 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href="#specialists">
                    Find a specialist
                    <ArrowRightIcon aria-hidden="true" />
                  </Link>
                </Button>
                <AssistantCta size="lg" className="w-full sm:w-auto" />
              </div>
            }
          />
        </Reveal>
      </PageContainer>

      <PageContainer size="narrow">
        <Reveal trigger="mount" delay={0.12} className="mt-10">
          <SpecialistSearch />
        </Reveal>

        <Reveal
          trigger="mount"
          delay={0.2}
          className="mt-12 grid gap-4 sm:grid-cols-3"
        >
          {trustMetrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-border/70 bg-card/80 p-4 text-center shadow-soft"
            >
              <p className="font-heading text-2xl font-semibold tracking-tight text-primary">
                {metric.value}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                {metric.label}
              </p>
            </div>
          ))}
        </Reveal>
      </PageContainer>
    </section>
  );
}
