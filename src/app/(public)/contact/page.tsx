"use client";

import { useState } from "react";
import {
  AlertTriangleIcon,
  ClockIcon,
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SendIcon,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageContainer } from "@/components/layout/page-container";
import { apiFetch } from "@/lib/api/client";

const ticketSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.email("Enter a valid email address").max(180),
  subject: z.string().trim().min(3, "Enter a subject").max(180),
  message: z.string().trim().min(10, "Enter at least 10 characters").max(4000),
});

type TicketForm = z.infer<typeof ticketSchema>;

const initialForm: TicketForm = { name: "", email: "", subject: "", message: "" };

const mapSrc =
  "https://www.openstreetmap.org/export/embed.html?bbox=90.3540%2C23.7350%2C90.3940%2C23.7570&layer=mapnik&marker=23.7461%2C90.3742";
const mapLink = "https://www.openstreetmap.org/?mlat=23.7461&mlon=90.3742#map=15/23.7461/90.3742";

export default function ContactPage() {
  const [form, setForm] = useState<TicketForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof TicketForm, string>>>({});

  function setField<K extends keyof TicketForm>(key: K, value: TicketForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = ticketSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof TicketForm, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof TicketForm | undefined;
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      toast.error("Please check the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ id: string; status: string }>("/api/v1/support-tickets", {
        method: "POST",
        body: JSON.stringify({ ...parsed.data, source: "contact-page" }),
      });
      if (!res.success) {
        toast.error(res.message || "Could not submit your message");
        return;
      }
      toast.success("Support ticket submitted. Our team will respond by email.");
      setForm(initialForm);
      setErrors({});
    } catch {
      toast.error("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="border-b border-border/70 bg-gradient-to-b from-secondary/40 to-background py-14 sm:py-18">
        <PageContainer className="space-y-4">
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Contact CareSync
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            Need help with a booking, payment, or verification? Reach our support team below or
            submit a ticket and we will follow up by email.
          </p>
        </PageContainer>
      </section>

      <section className="py-[var(--section-space)]">
        <PageContainer className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Submit a support ticket</CardTitle>
              <CardDescription>
                All fields are required. Messages are stored and reviewed by the CareSync support
                team.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={submit} noValidate>
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium">Full name *</span>
                  <Input
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.name)}
                    required
                  />
                  {errors.name ? <span className="text-xs text-destructive">{errors.name}</span> : null}
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium">Email address *</span>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    required
                  />
                  {errors.email ? <span className="text-xs text-destructive">{errors.email}</span> : null}
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium">Subject *</span>
                  <Input
                    value={form.subject}
                    onChange={(e) => setField("subject", e.target.value)}
                    placeholder="e.g. Help with payment confirmation"
                    aria-invalid={Boolean(errors.subject)}
                    required
                  />
                  {errors.subject ? <span className="text-xs text-destructive">{errors.subject}</span> : null}
                </label>
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium">Message *</span>
                  <textarea
                    className="min-h-36 w-full rounded-md border bg-background px-3 py-2 text-sm"
                    value={form.message}
                    onChange={(e) => setField("message", e.target.value)}
                    placeholder="Describe your question or include your appointment reference"
                    aria-invalid={Boolean(errors.message)}
                    maxLength={4000}
                    required
                  />
                  {errors.message ? <span className="text-xs text-destructive">{errors.message}</span> : null}
                </label>
                <Button type="submit" disabled={submitting} className="gap-2">
                  <SendIcon className="size-4" aria-hidden="true" />
                  {submitting ? "Submitting..." : "Submit ticket"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="border-destructive/30 bg-destructive/5 shadow-card">
              <CardHeader>
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangleIcon className="size-5" aria-hidden="true" />
                  <CardTitle>Emergency helpline</CardTitle>
                </div>
                <CardDescription>
                  CareSync is not an emergency service. For chest pain, difficulty breathing,
                  severe bleeding, or any life-threatening symptoms, call your local emergency
                  number immediately.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm font-semibold text-foreground">
                999 (Bangladesh) · 911 (United States) · or your local emergency number
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Support hotlines</CardTitle>
                <CardDescription>Available for booking, payment, and account assistance.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="flex items-center gap-3">
                  <PhoneIcon className="size-4 text-primary" aria-hidden="true" />
                  <span>24/7 support hotline: +1 (800) 555-0142</span>
                </p>
                <p className="flex items-center gap-3">
                  <ClockIcon className="size-4 text-primary" aria-hidden="true" />
                  <span>Central clinic desk: +880 2 4100 2200 (Sat–Thu, 9:00–20:00)</span>
                </p>
                <p className="flex items-center gap-3">
                  <MailIcon className="size-4 text-primary" aria-hidden="true" />
                  <span>support@caresync.health</span>
                </p>
                <p className="flex items-start gap-3">
                  <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    CareSync Central Clinic, 45 Health Avenue, Dhanmondi, Dhaka 1209, Bangladesh
                  </span>
                </p>
              </CardContent>
            </Card>

            <Card className="overflow-hidden shadow-card">
              <CardHeader className="pb-3">
                <CardTitle>Find our central clinic</CardTitle>
                <CardDescription>Interactive map — pan and zoom to explore the area.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <iframe
                  title="CareSync Central Clinic location map"
                  src={mapSrc}
                  className="h-64 w-full rounded-lg border"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  View larger map <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                </a>
              </CardContent>
            </Card>
          </div>
        </PageContainer>
      </section>
    </>
  );
}
