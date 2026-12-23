"use client";

import Link from "next/link";
import { ArrowRightIcon, BadgeCheckIcon, BriefcaseMedicalIcon, WalletIcon } from "lucide-react";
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
import { WishlistButton } from "./wishlist-button";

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
      <CardHeader className="flex-row items-start gap-4 space-y-0">
        <Avatar className="size-14 border border-border/70">
          {doctor.imageUrl ? <AvatarImage src={doctor.imageUrl} alt={doctor.name} /> : null}
          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
            {getInitials(doctor.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h3 id={headingId} className="text-lg font-semibold leading-tight text-foreground">
                {doctor.name}
              </h3>
              <CardDescription className="text-sm">{doctor.specialization}</CardDescription>
            </div>

            <div className="flex items-center gap-1.5">
              {doctor.verified ? (
                <Badge
                  variant="secondary"
                  className="gap-1 whitespace-nowrap"
                  aria-label="Verified doctor"
                >
                  <BadgeCheckIcon aria-hidden="true" />
                  Verified
                </Badge>
              ) : null}
              <WishlistButton doctorId={doctor.id} />
            </div>
          </div>

        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-sm text-muted-foreground">{doctor.qualifications.join(" | ")}</p>

        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-lg border bg-background/70 px-3 py-2">
            <BriefcaseMedicalIcon className="size-4 text-primary" aria-hidden="true" />
            <span className="text-muted-foreground">
              <span className="font-medium text-foreground">{doctor.experienceYears}+</span> years
              experience
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-lg border bg-background/70 px-3 py-2">
            <WalletIcon className="size-4 text-primary" aria-hidden="true" />
            <span className="text-muted-foreground">
              <span className="font-medium text-foreground">
                {formatFee(doctor.consultationFee, doctor.currency)}
              </span>{" "}
              fee
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="mt-auto">
        <Button asChild className="w-full">
          <Link href={`/doctors/${doctor.id}`}>
            View slots & book
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}




