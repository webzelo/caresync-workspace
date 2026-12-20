
"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheckIcon,
  MessageSquareQuoteIcon,
  StarIcon,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";

import {
  getPublicTestimonials,
  type PublicTestimonial,
} from "@/lib/api/public-data";

type LoadState = "loading" | "ready" | "error";

function formatReviewDate(value: string | null): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
  }).format(date);
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          className={
            index < rating
              ? "size-4 fill-amber-400 text-amber-400"
              : "size-4 text-muted-foreground/30"
          }
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function TestimonialCard({
  testimonial,
  index,
}: {
  testimonial: PublicTestimonial;
  index: number;
}) {
  const reviewDate = formatReviewDate(testimonial.createdAt);

  return (
    <Reveal delay={index * 0.07} className="h-full">
      <Card className="group flex h-full flex-col border-border/70 bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-float">
        <CardContent className="flex flex-1 flex-col p-6">
          <div className="flex items-center justify-between gap-3">
            <RatingStars rating={testimonial.rating} />

            <Badge
              variant="secondary"
              className="gap-1 whitespace-nowrap text-[10px]"
            >
              <BadgeCheckIcon
                className="size-3"
                aria-hidden="true"
              />
              Verified
            </Badge>
          </div>

          <MessageSquareQuoteIcon
            className="mt-6 size-7 text-primary/30"
            aria-hidden="true"
          />

          <blockquote className="mt-3 flex-1 text-sm leading-7 text-foreground">
            &ldquo;{testimonial.comment}&rdquo;
          </blockquote>

          <div className="mt-6 border-t border-border/70 pt-4">
            <p className="text-sm font-semibold text-foreground">
              {testimonial.patientLabel}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Consultation with {testimonial.doctorName}
            </p>

            {reviewDate && (
              <p className="mt-1 text-xs text-muted-foreground">
                {reviewDate}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Reveal>
  );
}

export function TestimonialsSection() {
  const [testimonials, setTestimonials] =
    useState<PublicTestimonial[]>([]);

  const [loadState, setLoadState] =
    useState<LoadState>("loading");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getPublicTestimonials(controller.signal, 6)
      .then((result) => {
        if (controller.signal.aborted) return;

        setTestimonials(result.testimonials);
        setLoadState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadState("error");
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  function handleRetry() {
    setLoadState("loading");
    setReloadKey((key) => key + 1);
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-[var(--section-space)]"
    >
      <PageContainer>
        <Reveal>
          <SectionHeader
            id="testimonials-heading"
            eyebrow="Patient experiences"
            title="What patients say about their care"
            description="Read feedback shared by patients after completing consultations with CareSync specialists."
          />
        </Reveal>

        <div className="mt-8">
          {loadState === "loading" && (
            <LoadingState
              title="Loading patient experiences"
              description="Fetching published patient reviews..."
            />
          )}

          {loadState === "error" && (
            <ErrorState
              title="Unable to load patient testimonials"
              description="Patient feedback is temporarily unavailable. Please try again."
              onRetry={handleRetry}
            />
          )}

          {loadState === "ready" && testimonials.length === 0 && (
            <EmptyState
              icon={
                <MessageSquareQuoteIcon
                  className="size-6"
                  aria-hidden="true"
                />
              }
              title="Patient stories are coming soon"
              description="Published patient experiences will appear here as eligible reviews become available."
            />
          )}

          {loadState === "ready" && testimonials.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <TestimonialCard
                  key={testimonial._id}
                  testimonial={testimonial}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
