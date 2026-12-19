"use client";

import { ArrowRightIcon, BadgeCheckIcon, BriefcaseMedicalIcon, WalletIcon } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { FeaturedDoctor } from "@/lib/api/public-data";

function getInitials(name: string) {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function formatFee(fee: number, currency: string) {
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

type DoctorCardProps = {
  doctor: FeaturedDoctor;
};

export function DoctorCard({ doctor }: DoctorCardProps) {
  const headingId = `doctor-${doctor.id}`;

  return (
    <Card aria-labelledby={headingId} className="flex h-full flex-col shadow-card">
      <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
        <Avatar className="size-16 border-2 border-background shadow-soft">
          {doctor.imageUrl && (
            <AvatarImage src={doctor.imageUrl} alt={`Portrait of ${doctor.name}`} />
          )}
          <AvatarFallback className="bg-primary/10 font-semibold text-primary">
            {getInitials(doctor.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={headingId} className="font-heading text-lg leading-tight font-semibold">
              {doctor.name}
            </h3>
            {doctor.verified && (
              <Badge variant="secondary" className="gap-1 px-2 py-0.5 text-xs">
                <BadgeCheckIcon aria-hidden="true" className="size-3.5" />
                Verified
              </Badge>
            )}
          </div>
          <CardDescription className="mt-1 font-medium text-primary">
            {doctor.specialization}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4 pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Qualifications
          </p>
          <p className="mt-1 text-sm leading-6">{doctor.qualifications.join(" · ")}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-secondary/60 p-3">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <BriefcaseMedicalIcon aria-hidden="true" className="size-3.5" />
              Experience
            </p>
            <p className="mt-1 font-heading text-sm font-semibold">
              {doctor.experienceYears} years
            </p>
          </div>
          <div className="rounded-lg bg-secondary/60 p-3">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <WalletIcon aria-hidden="true" className="size-3.5" />
              Consultation fee
            </p>
            <p className="mt-1 font-heading text-sm font-semibold">
              {formatFee(doctor.consultationFee, doctor.currency)}
            </p>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          aria-label={`View profile for ${doctor.name}`}
          onClick={() =>
            toast.info("Doctor profiles open with the specialist directory.", {
              description: doctor.name,
            })
          }
        >
          View Profile
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </CardFooter>
    </Card>
  );
}
