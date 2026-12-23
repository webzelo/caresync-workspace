import Link from "next/link";
import {
  AwardIcon,
  Building2Icon,
  EyeIcon,
  HeartPulseIcon,
  LockKeyholeIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  TargetIcon,
  UsersIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageContainer } from "@/components/layout/page-container";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader } from "@/components/layout/section-header";

const advisoryTeam = [
  {
    name: "Dr. Farhana Akter",
    role: "Chief Medical Advisor · Cardiology",
    credentials: "MBBS, FCPS (Cardiology) · 16 years of clinical practice",
    focus: "Oversees clinical verification standards and cardiovascular care pathways.",
  },
  {
    name: "Dr. Tanmay Barua",
    role: "Clinical Quality Lead · General Medicine",
    credentials: "MBBS, MD (Internal Medicine) · 14 years of clinical practice",
    focus: "Reviews triage guidance, consultation documentation, and continuity of care.",
  },
  {
    name: "Dr. Sabina Yeasmin",
    role: "Patient Safety Advisor · Pediatrics",
    credentials: "MBBS, DCH · 12 years of clinical practice",
    focus: "Guides safe pediatric referrals and family-centered consultation policies.",
  },
];

const partnerCenters = [
  {
    name: "CareSync Central Clinic",
    location: "45 Health Avenue, Dhanmondi, Dhaka 1209",
    departments: "Cardiology · General Medicine · Dermatology",
    phone: "+880 2 4100 2200",
  },
  {
    name: "Northside Specialist Center",
    location: "12 Sector 7 Road, Uttara, Dhaka 1230",
    departments: "Neurology · Orthopedics · Pediatrics",
    phone: "+880 2 4100 2211",
  },
];

const clinicalStandards = [
  {
    title: "Verified specialists",
    description:
      "Every operator submits a medical license number and supporting document. Administrators review credentials before a profile is approved for public booking.",
    icon: ShieldCheckIcon,
  },
  {
    title: "Transparent pricing",
    description:
      "Consultation fees and consultation modes (online or in-person) are shown before slot selection, with itemized receipts after server-verified payment.",
    icon: AwardIcon,
  },
  {
    title: "Protected patient data",
    description:
      "Symptoms, medical history, consultation notes, and prescriptions are visible only to the patient and the treating operator through role-checked endpoints.",
    icon: LockKeyholeIcon,
  },
  {
    title: "Continuity of care",
    description:
      "Appointments, attendance, digital prescriptions, and consultation documents remain in one timeline so follow-up visits are well informed.",
    icon: StethoscopeIcon,
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-border/70 bg-gradient-to-b from-secondary/40 to-background py-16 sm:py-20">
        <PageContainer>
          <Reveal className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-secondary/70 px-3 py-1 text-xs font-semibold text-primary">
              <HeartPulseIcon className="size-3.5" aria-hidden="true" />
              About CareSync
            </span>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Coordinated specialist care, built around trust
            </h1>
            <p className="text-base leading-7 text-muted-foreground">
              CareSync is a telehealth and specialist booking platform that connects patients with
              verified doctors and private medical centers. We make it straightforward to find the
              right department, reserve a real consultation slot, pay securely, and keep care records
              organized in one place.
            </p>
          </Reveal>
        </PageContainer>
      </section>

      <section className="py-[var(--section-space)]">
        <PageContainer>
          <SectionHeader eyebrow="Our purpose" title="Vision and mission" />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <Reveal>
              <Card className="h-full shadow-card">
                <CardHeader>
                  <EyeIcon className="size-6 text-primary" aria-hidden="true" />
                  <CardTitle className="mt-2">Our vision</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-7 text-muted-foreground">
                  A healthcare journey where every patient can reach a qualified specialist without
                  confusing directories, duplicate bookings, or unclear costs — online or at a
                  trusted local clinic.
                </CardContent>
              </Card>
            </Reveal>
            <Reveal delay={0.08}>
              <Card className="h-full shadow-card">
                <CardHeader>
                  <TargetIcon className="size-6 text-primary" aria-hidden="true" />
                  <CardTitle className="mt-2">Our mission</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-7 text-muted-foreground">
                  To verify every participating provider, protect sensitive health information,
                  prevent double-booked appointments through real-time slot controls, and give
                  patients clear guidance before and after each consultation.
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </PageContainer>
      </section>

      <section className="border-y border-border/70 bg-card py-[var(--section-space)]">
        <PageContainer>
          <SectionHeader
            eyebrow="Clinical governance"
            title="Healthcare advisory team"
            description="Practicing clinicians guide our verification criteria, safety messaging, and consultation standards."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {advisoryTeam.map((member, index) => (
              <Reveal key={member.name} delay={index * 0.06} className="h-full">
                <Card className="h-full shadow-card">
                  <CardHeader>
                    <div className="grid size-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
                      <StethoscopeIcon className="size-5" aria-hidden="true" />
                    </div>
                    <CardTitle className="mt-2">{member.name}</CardTitle>
                    <CardDescription>{member.role}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">{member.credentials}</p>
                    <p className="leading-6">{member.focus}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </PageContainer>
      </section>

      <section className="py-[var(--section-space)]">
        <PageContainer>
          <SectionHeader
            eyebrow="Care network"
            title="Partner medical centers"
            description="In-person consultations are delivered with partner clinics and diagnostic centers."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {partnerCenters.map((center, index) => (
              <Reveal key={center.name} delay={index * 0.06} className="h-full">
                <Card className="h-full shadow-card">
                  <CardHeader>
                    <Building2Icon className="size-6 text-primary" aria-hidden="true" />
                    <CardTitle className="mt-2">{center.name}</CardTitle>
                    <CardDescription>{center.location}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm text-muted-foreground">
                    <p>{center.departments}</p>
                    <p>Appointments &amp; inquiries: {center.phone}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </PageContainer>
      </section>

      <section className="border-t border-border/70 bg-card py-[var(--section-space)]">
        <PageContainer>
          <SectionHeader
            eyebrow="Our commitments"
            title="Core clinical standards"
            description="The same safeguards apply to every specialist and every appointment on CareSync."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {clinicalStandards.map(({ title, description, icon: Icon }, index) => (
              <Reveal key={title} delay={index * 0.05} className="h-full">
                <Card className="h-full shadow-card">
                  <CardHeader>
                    <Icon className="size-6 text-primary" aria-hidden="true" />
                    <CardTitle className="mt-2">{title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-7 text-muted-foreground">
                    {description}
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-accent/40 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <UsersIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Questions or feedback?</p>
                <p className="text-sm text-muted-foreground">
                  Reach our support team or submit a ticket through the contact page. CareSync is an
                  informational booking platform and does not provide emergency care.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline">
                <Link href="/contact">Contact us</Link>
              </Button>
              <Button asChild>
                <Link href="/specialists">Find specialists</Link>
              </Button>
            </div>
          </Reveal>
        </PageContainer>
      </section>
    </>
  );
}
