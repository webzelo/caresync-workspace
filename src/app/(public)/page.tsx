import {
  BrainIcon,
  BabyIcon,
  CalendarDaysIcon,
  CreditCardIcon,
  HeartPulseIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  VideoIcon,
} from "lucide-react";
import { AssistantCta } from "@/components/public/assistant-cta";
import { SpecialistSearch } from "@/components/public/specialist-search";
import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const trustMetrics = [
  { value: "10,000+", label: "consultations coordinated" },
  { value: "98.4%", label: "patient satisfaction" },
  { value: "24/7", label: "guided support access" },
];

const featuredSpecialties = [
  {
    title: "Cardiology",
    description: "Heart and circulatory care from verified cardiologists.",
    icon: HeartPulseIcon,
  },
  {
    title: "Neurology",
    description: "Specialist evaluation for brain, nerve, and spine concerns.",
    icon: BrainIcon,
  },
  {
    title: "Pediatrics",
    description: "Child-focused consultations with trusted pediatricians.",
    icon: BabyIcon,
  },
];

const departments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
];

const workflowSteps = [
  {
    title: "Find Doctor",
    description: "Search verified specialists by specialty, fee, and location.",
    icon: SearchIcon,
  },
  {
    title: "Pick Slot",
    description: "Choose a consultation time that fits your schedule.",
    icon: CalendarDaysIcon,
  },
  {
    title: "Instant Payment",
    description: "Complete secure checkout through the sandbox payment gateway.",
    icon: CreditCardIcon,
  },
  {
    title: "Get Consultation",
    description: "Join online or visit the clinic, then track your care notes.",
    icon: VideoIcon,
  },
];

export default function Home() {
  return (
    <>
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
          <Reveal className="mx-auto max-w-3xl text-center">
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
            />
          </Reveal>

        </PageContainer>

        <PageContainer size="narrow">
          <Reveal delay={0.1} className="mt-10">
            <SpecialistSearch />
          </Reveal>

          <Reveal delay={0.16} className="mt-12 grid gap-4 sm:grid-cols-3">
            {trustMetrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-border/70 bg-card/80 p-4 text-center shadow-soft"
              >
                <p className="font-heading text-2xl font-semibold tracking-tight text-primary">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{metric.label}</p>
              </div>
            ))}
          </Reveal>
        </PageContainer>
      </section>

      <section
        id="specialists"
        aria-labelledby="specialists-heading"
        className="py-[var(--section-space)]"
      >
        <PageContainer>
          <Reveal>
            <SectionHeader
              id="specialists-heading"
              eyebrow="Featured specialists"
              eyebrowVariant="outline"
              title="Find the right care, faster"
              description="Browse trusted specialties and move directly into verified profiles as the catalog becomes available."
            />
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredSpecialties.map(({ title, description, icon: Icon }, index) => (
              <Reveal key={title} delay={index * 0.06} className="h-full">
                <Card className="h-full shadow-card">
                  <CardHeader>
                    <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="mt-3">{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <Badge variant="secondary">Verified</Badge>
                  </CardFooter>
                </Card>
              </Reveal>
            ))}
          </div>
        </PageContainer>
      </section>

      <section
        id="departments"
        aria-labelledby="departments-heading"
        className="border-y border-border/70 bg-card py-[var(--section-space)]"
      >
        <PageContainer>
          <Reveal>
            <SectionHeader
              id="departments-heading"
              eyebrow="Clinics & departments"
              eyebrowVariant="outline"
              title="Care organized around your needs"
              description="Explore the core specialties CareSync supports. Provider profiles are added by verified operators."
            />
          </Reveal>

          <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-2">
            {departments.map((department) => (
              <Badge key={department} variant="secondary" className="px-3 py-1.5 text-sm">
                {department}
              </Badge>
            ))}
          </Reveal>
        </PageContainer>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="py-[var(--section-space)]"
      >
        <PageContainer>
          <Reveal>
            <SectionHeader
              id="how-it-works-heading"
              eyebrow="How CareSync works"
              eyebrowVariant="outline"
              title="Four steps from search to consultation"
            />
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map(({ title, description, icon: Icon }, index) => (
              <Reveal key={title} delay={index * 0.06} className="h-full">
                <Card className="h-full shadow-card">
                  <CardHeader>
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">
                      Step {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-2 grid size-10 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="mt-2">{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                </Card>
              </Reveal>
            ))}
          </div>
        </PageContainer>
      </section>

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

      <section aria-labelledby="cta-heading" className="py-[var(--section-space)]">
        <PageContainer>
          <Reveal className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary px-6 py-8 text-primary-foreground shadow-card sm:flex-row sm:items-center">
            <div>
              <h2 id="cta-heading" className="font-heading text-xl font-semibold tracking-tight">
                Ready when you are
              </h2>
              <p className="mt-1 text-sm text-primary-foreground">
                Create an account to keep appointments, payments, and care notes in one place.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" type="button" disabled title="Available with the auth stage">
                Log in
              </Button>
              <Button variant="secondary" type="button" disabled title="Available with the auth stage">
                Register
              </Button>
            </div>
          </Reveal>
        </PageContainer>
      </section>
    </>
  );
}
