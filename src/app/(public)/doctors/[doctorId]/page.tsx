import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  BriefcaseMedicalIcon,
  MapPinIcon,
  StarIcon,
  WalletIcon,
} from "lucide-react";
import { DoctorBookingPanel } from "@/components/public/doctor-booking-panel";
import { WishlistButton } from "@/components/public/wishlist-button";
import { ErrorState } from "@/components/feedback/error-state";
import { PageContainer } from "@/components/layout/page-container";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getDoctorById } from "@/lib/api/public-data";

type DoctorDetailPageProps = {
  params: Promise<{ doctorId: string }>;
};

function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function formatFee(fee: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(fee);
  } catch {
    return `${fee} ${currency}`;
  }
}

export default async function DoctorDetailPage({ params }: DoctorDetailPageProps) {
  const { doctorId } = await params;

  let result;
  try {
    result = await getDoctorById(doctorId);
  } catch {
    result = null;
  }

  if (result && !result.available) {
    return (
      <PageContainer className="py-[var(--section-space)]">
        <ErrorState
          title="Specialist directory unavailable"
          description="We could not load this profile right now. Please try again shortly."
        />
      </PageContainer>
    );
  }

  if (!result?.doctor) {
    notFound();
  }

  const doctor = result.doctor;

  return (
    <section aria-labelledby="doctor-detail-heading" className="py-[var(--section-space)]">
      <PageContainer>
        <Button asChild variant="ghost" className="mb-6 px-0">
          <Link href="/specialists">
            <ArrowLeftIcon aria-hidden="true" />
            Back to specialists
          </Link>
        </Button>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Card className="h-fit shadow-card">
            <CardHeader className="flex-row items-start gap-4 space-y-0">
              <Avatar className="size-16 border border-border/70">
                {doctor.imageUrl ? (
                  <AvatarImage src={doctor.imageUrl} alt={doctor.name} />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                  {initials(doctor.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h1 id="doctor-detail-heading" className="text-2xl font-semibold leading-tight">
                      {doctor.name}
                    </h1>
                    <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {doctor.verified ? (
                      <Badge variant="secondary" className="gap-1">
                        <BadgeCheckIcon aria-hidden="true" />
                        Verified
                      </Badge>
                    ) : null}
                    <WishlistButton doctorId={doctor.id} showLabel size="sm" className="h-7 px-2.5 text-xs" />
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-lg border bg-background/70 px-3 py-2 text-sm">
                  <BriefcaseMedicalIcon className="size-4 text-primary" aria-hidden="true" />
                  <span>{doctor.experienceYears}+ years experience</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border bg-background/70 px-3 py-2 text-sm">
                  <WalletIcon className="size-4 text-primary" aria-hidden="true" />
                  <span>{formatFee(doctor.consultationFee, doctor.currency)} consultation</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border bg-background/70 px-3 py-2 text-sm">
                  <StarIcon className="size-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                  <span>
                    {doctor.ratingAverage.toFixed(1)} ({doctor.ratingCount} reviews)
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border bg-background/70 px-3 py-2 text-sm">
                  <MapPinIcon className="size-4 text-primary" aria-hidden="true" />
                  <span>{doctor.location ?? "Location not specified"}</span>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold">Qualifications</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {doctor.qualifications.join(" • ") || "Not provided"}
                </p>
              </div>

              {doctor.specialties.length > 0 ? (
                <div>
                  <h2 className="text-sm font-semibold">Areas of care</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {doctor.specialties.map((specialty) => (
                      <Badge key={specialty} variant="outline">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              {doctor.consultationModes.length > 0 ? (
                <div>
                  <h2 className="text-sm font-semibold">Consultation modes</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {doctor.consultationModes
                      .map((mode) => (mode === "ONLINE" ? "Online" : "In-person"))
                      .join(" · ")}
                  </p>
                </div>
              ) : null}

              {doctor.bio ? (
                <div>
                  <h2 className="text-sm font-semibold">About</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{doctor.bio}</p>
                </div>
              ) : null}

              {doctor.clinicName ? (
                <div>
                  <h2 className="text-sm font-semibold">Clinic</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {doctor.clinicName}
                    {doctor.clinicAddress ? ` — ${doctor.clinicAddress}` : ""}
                  </p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <DoctorBookingPanel doctorId={doctorId} doctorName={doctor.name} />
        </div>
      </PageContainer>
    </section>
  );
}
