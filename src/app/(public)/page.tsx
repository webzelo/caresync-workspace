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
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-secondary/50 via-background to-background py-16 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 size-96 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 size-80 rounded-full bg-accent/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-5 px-3 py-1">
              <ShieldCheckIcon aria-hidden="true" />
              Verified specialist network
            </Badge>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Trusted specialist care, arranged with confidence
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              CareSync brings verified doctors, transparent fees, and simple appointment booking into one calm,
              secure healthcare workspace.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mx-auto mt-10 max-w-4xl">
            <SpecialistSearch />
          </Reveal>

          <Reveal delay={0.16} className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3">
            {trustMetrics.map((metric) => (
              <div key={metric.label} className="rounded-xl border border-border/70 bg-card/80 p-4 text-center shadow-soft">
                <p className="font-heading text-2xl font-semibold tracking-tight text-primary">{metric.value}</p>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{metric.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="specialists" className="mx-auto max-w-7xl px-4 py-[var(--section-space)] sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="outline">Featured specialists</Badge>
            <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Find the right care, faster
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              Browse trusted specialties and move directly into verified profiles as the catalog becomes available.
            </p>
          </div>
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
      </section>

      <section id="departments" className="border-y border-border/70 bg-card py-[var(--section-space)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <Badge variant="outline">Clinics &amp; departments</Badge>
            <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Care organized around your needs
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              Explore the core specialties CareSync supports. Provider profiles are added by verified operators.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-2">
            {departments.map((department) => (
              <Badge key={department} variant="secondary" className="px-3 py-1.5 text-sm">
                {department}
              </Badge>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-[var(--section-space)] sm:px-6 lg:px-8">
        <Reveal>
          <Badge variant="outline">How CareSync works</Badge>
          <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Four steps from search to consultation
          </h2>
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
      </section>

      <section id="ai-assistant" className="border-t border-border/70 bg-card py-[var(--section-space)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-secondary/70 via-card to-accent/25 shadow-card">
              <CardContent className="flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12">
                <div className="max-w-2xl">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
                    <SparklesIcon className="size-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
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
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-[var(--section-space)] sm:px-6 lg:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary px-6 py-8 text-primary-foreground shadow-card sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-tight">Ready when you are</h2>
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
      </section>
    </>
  );
}
