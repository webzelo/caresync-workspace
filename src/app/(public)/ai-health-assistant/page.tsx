"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertTriangleIcon, BotIcon, Loader2Icon, SendIcon, ShieldAlertIcon, StethoscopeIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api/client";
import { AUTH_CHANGED_EVENT } from "@/lib/auth/session";
import { getToken } from "@/lib/auth/token";

type ChatRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  urgency?: "routine" | "soon" | "emergency";
  recommendedDepartments?: Array<{ name: string; slug: string; reason: string }>;
  suggestedSpecialists?: Array<{
    id: string;
    name: string;
    department: string;
    departmentSlug: string | null;
    location: string;
    consultationFee: number;
    profileUrl: string;
  }>;
  disclaimer?: string;
};

type AiChatResponse = {
  reply: string;
  urgency: "routine" | "soon" | "emergency";
  recommendedDepartments: Array<{ name: string; slug: string; reason: string }>;
  suggestedSpecialists: Array<{
    id: string;
    name: string;
    department: string;
    departmentSlug: string | null;
    location: string;
    consultationFee: number;
    profileUrl: string;
  }>;
  disclaimer: string;
};

const STARTER: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi, I’m the CareSync AI Health Assistant. Describe your symptoms or health question (for example: duration, severity, and any key concerns). I can share general guidance, suggest a relevant department, and help you find a verified specialist.",
  disclaimer:
    "This is general information only — not a diagnosis, not a prescription, and not a substitute for professional medical advice.",
};

const SUGGESTIONS = [
  "I have had a sore throat and mild fever for 2 days. Which specialist should I see?",
  "I feel chest tightness when walking upstairs. What department is appropriate?",
  "My child has a skin rash and itching. Who should we consult?",
];

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function subscribeToAuthChanges(callback: () => void) {
  window.addEventListener(AUTH_CHANGED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export default function AiHealthAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([STARTER]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const hasToken = useSyncExternalStore(
    subscribeToAuthChanges,
    () => Boolean(getToken()),
    () => null,
  );
  const needsSignIn = sessionExpired || hasToken === false;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const canSend = useMemo(() => input.trim().length >= 5 && !loading, [input, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 5 || loading) return;
    const token = getToken();
    if (!token) {
      setSessionExpired(true);
      toast.error("Please sign in to use the AI Health Assistant.");
      return;
    }

    const userMessage: ChatMessage = { id: uid(), role: "user", text: trimmed };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    const history = nextMessages
      .filter((m) => m.id !== "welcome")
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const res = await apiFetch<AiChatResponse>(
      "/api/v1/ai/chat",
      { method: "POST", body: JSON.stringify({ message: trimmed, history }) },
      token,
    );

    setLoading(false);

    if (!res.success || !res.data) {
      const message = res.message || "Could not get an AI response.";
      toast.error(message);
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          text:
            res.status === 401
              ? "Your session has expired. Please sign in again to continue."
              : "I couldn’t generate a response right now. Please try again in a moment. If this feels urgent, contact local emergency services.",
          disclaimer:
            "This is general information only — not a diagnosis, not a prescription, and not a substitute for professional medical advice.",
        },
      ]);
      if (res.status === 401) setSessionExpired(true);
      return;
    }

    const data = res.data;
    setMessages((prev) => [
      ...prev,
      {
        id: uid(),
        role: "assistant",
        text: data.reply,
        urgency: data.urgency,
        recommendedDepartments: data.recommendedDepartments ?? [],
        suggestedSpecialists: data.suggestedSpecialists ?? [],
        disclaimer: data.disclaimer,
      },
    ]);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-6 space-y-2">
        <p className="text-primary text-xs font-semibold uppercase tracking-[0.24em]">CareSync AI</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">AI Health Assistant</h1>
        <p className="text-muted-foreground max-w-3xl text-sm leading-6 sm:text-base">
          Describe your symptoms or health question. The assistant can suggest a relevant department and verified specialists available on CareSync.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="shadow-card">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BotIcon className="text-primary size-5" /> Chat
            </CardTitle>
            <CardDescription>For general guidance only. Do not use for emergencies.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div ref={listRef} className="max-h-[60vh] min-h-[360px] space-y-4 overflow-y-auto p-4 sm:p-5">
              {messages.map((m) => (
                <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={
                      m.role === "user"
                        ? "bg-primary text-primary-foreground max-w-[85%] rounded-2xl rounded-br-md px-4 py-3 text-sm"
                        : "bg-muted/60 max-w-[92%] rounded-2xl rounded-bl-md border px-4 py-3 text-sm"
                    }
                  >
                    {m.urgency === "emergency" ? (
                      <div className="mb-2 flex items-center gap-2 rounded-md bg-rose-100 px-2.5 py-2 text-xs font-medium text-rose-800 dark:bg-rose-500/15 dark:text-rose-300">
                        <ShieldAlertIcon className="size-4" /> Possible emergency — seek urgent care now.
                      </div>
                    ) : null}
                    <p className="whitespace-pre-wrap leading-6">{m.text}</p>

                    {m.recommendedDepartments && m.recommendedDepartments.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Suggested departments</p>
                        <div className="flex flex-wrap gap-2">
                          {m.recommendedDepartments.map((d) => (
                            <Link
                              key={d.slug}
                              href={`/specialists?department=${encodeURIComponent(d.name)}`}
                              className="bg-background hover:bg-accent inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium"
                            >
                              {d.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {m.suggestedSpecialists && m.suggestedSpecialists.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Verified specialists</p>
                        <div className="grid gap-2">
                          {m.suggestedSpecialists.map((s) => (
                            <Link
                              key={s.id}
                              href={s.profileUrl}
                              className="bg-background hover:bg-accent rounded-lg border p-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium">{s.name}</span>
                                <span className="text-muted-foreground text-xs">BDT {s.consultationFee}</span>
                              </div>
                              <div className="text-muted-foreground mt-0.5 text-xs">
                                {s.department} · {s.location}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {m.disclaimer ? <p className="text-muted-foreground mt-3 border-t pt-2 text-[11px] leading-5">{m.disclaimer}</p> : null}
                  </div>
                </div>
              ))}

              {loading ? (
                <div className="flex justify-start">
                  <div className="bg-muted/60 flex items-center gap-2 rounded-2xl rounded-bl-md border px-4 py-3 text-sm text-muted-foreground">
                    <Loader2Icon className="size-4 animate-spin" /> Generating safe guidance...
                  </div>
                </div>
              ) : null}
            </div>

            <div className="border-t p-4 sm:p-5">
              {needsSignIn ? (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <span>Sign in to use the AI Health Assistant.</span>
                  <Button asChild size="sm" variant="outline"><Link href="/login?next=/ai-health-assistant">Sign in</Link></Button>
                </div>
              ) : null}

              <div className="mb-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setInput(s)}
                    className="hover:bg-muted rounded-full border px-3 py-1.5 text-left text-xs text-muted-foreground"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(input);
                }}
              >
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe your symptoms or ask a health question..."
                  className="border-input bg-background min-h-24 flex-1 rounded-md border px-3 py-2 text-sm"
                  maxLength={1200}
                />
                <Button type="submit" className="self-end" disabled={!canSend}>
                  {loading ? <Loader2Icon className="size-4 animate-spin" /> : <SendIcon className="size-4" />}
                  Send
                </Button>
              </form>
              <p className="text-muted-foreground mt-2 text-xs">Press Send to submit. Avoid sharing unnecessary personal identifiers.</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base"><AlertTriangleIcon className="size-4 text-amber-600" /> Safety disclaimer</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2 text-sm leading-6">
              <p>This assistant provides general information only.</p>
              <p>It does <span className="text-foreground font-medium">not</span> diagnose conditions, prescribe medication, or replace a qualified doctor.</p>
              <p className="text-foreground font-medium">For emergencies (chest pain, trouble breathing, stroke signs, severe bleeding, unconsciousness), contact local emergency services immediately.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base"><StethoscopeIcon className="size-4 text-primary" /> What it can do</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2 text-sm leading-6">
              <p>Suggest which CareSync department may be relevant.</p>
              <p>Show verified specialists available on the platform.</p>
              <p>Help you decide when to book a consultation.</p>
              <div className="pt-2">
                <Button asChild variant="outline" size="sm" className="w-full"><Link href="/specialists">Browse specialists</Link></Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
