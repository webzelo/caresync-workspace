"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MessageSquareQuoteIcon,
  StarIcon,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeader } from "@/components/layout/section-header";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date);
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          className={index < rating ? "size-4 fill-amber-400 text-amber-400" : "size-4 text-muted-foreground/30"}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function TestimonialCard({ testimonial }: { testimonial: PublicTestimonial }) {
  const reviewDate = formatReviewDate(testimonial.createdAt);

  return (
    <Card className="group flex h-full flex-col border-border/70 bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-float">
      <CardContent className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <RatingStars rating={testimonial.rating} />
          <Badge variant="secondary" className="gap-1 whitespace-nowrap text-[10px]">
            <BadgeCheckIcon className="size-3" aria-hidden="true" />
            Verified
          </Badge>
        </div>

        <MessageSquareQuoteIcon className="mt-6 size-7 text-primary/30" aria-hidden="true" />

        <blockquote className="mt-3 flex-1 text-sm leading-7 text-foreground">
          &ldquo;{testimonial.comment}&rdquo;
        </blockquote>

        <div className="mt-6 border-t border-border/70 pt-4">
          <p className="text-sm font-semibold text-foreground">{testimonial.patientLabel}</p>
          <p className="mt-1 text-xs text-muted-foreground">Consultation with {testimonial.doctorName}</p>
          {reviewDate && <p className="mt-1 text-xs text-muted-foreground">{reviewDate}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getPublicTestimonials(controller.signal, 6)
      .then((result) => {
        if (controller.signal.aborted) return;
        setTestimonials(result.testimonials);
        setActive(0);
        setLoadState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadState("error");
      });
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    if (loadState !== "ready" || testimonials.length <= 1 || paused) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % testimonials.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [loadState, testimonials.length, paused]);

  function handleRetry() {
    setLoadState("loading");
    setReloadKey((key) => key + 1);
  }

  const total = testimonials.length;
  const windowSize = total >= 3 ? 3 : Math.max(1, total);
  const visible = Array.from({ length: Math.min(windowSize, total) }, (_, i) => testimonials[(active + i) % total]);

  function go(step: number) {
    if (total === 0) return;
    setActive((current) => (current + step + total) % total);
  }

  return (
    <section id="testimonials" aria-labelledby="testimonials-heading" className="py-[var(--section-space)]">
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
            <LoadingState title="Loading patient experiences" description="Fetching published patient reviews..." />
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
              icon={<MessageSquareQuoteIcon className="size-6" aria-hidden="true" />}
              title="Patient stories are coming soon"
              description="Published patient experiences will appear here as eligible reviews become available."
            />
          )}

          {loadState === "ready" && testimonials.length > 0 && (
            <div
              className="space-y-5"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocusCapture={() => setPaused(true)}
              onBlurCapture={() => setPaused(false)}
            >
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
                {visible.map((testimonial, index) => (
                  <Reveal key={`${testimonial._id}-${active}-${index}`} delay={index * 0.04} className="h-full">
                    <TestimonialCard testimonial={testimonial} />
                  </Reveal>
                ))}
              </div>

              {total > 1 && (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="icon-sm" aria-label="Previous testimonial" onClick={() => go(-1)}>
                      <ChevronLeftIcon className="size-4" />
                    </Button>
                    <Button type="button" variant="outline" size="icon-sm" aria-label="Next testimonial" onClick={() => go(1)}>
                      <ChevronRightIcon className="size-4" />
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      {active + 1} / {total}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5" aria-label="Testimonial position">
                    {testimonials.map((item, index) => (
                      <button
                        key={item._id}
                        type="button"
                        aria-label={`Go to testimonial ${index + 1}`}
                        aria-current={index === active ? "true" : undefined}
                        onClick={() => setActive(index)}
                        className={`h-2 rounded-full transition-all ${index === active ? "w-5 bg-primary" : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
