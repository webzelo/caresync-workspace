"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  beginGoogleSignIn,
  completeSessionLogin,
  getErrorMessage,
  getPostAuthPath,
  getSessionFromStoredToken,
  signInSchema,
  signInWithEmail,
} from "@/lib/auth/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    async function handleSession() {
      const params = new URLSearchParams(window.location.search);
      const oauthError = params.get("error") ?? (params.get("oauth") === "error" ? "oauth_failed" : null);
      if (oauthError) {
        toast.error("Google sign-in could not be completed. Please try again or use email and password.");
        window.history.replaceState({}, "", "/login");
      }

      const existingUser = await getSessionFromStoredToken();
      if (existingUser) {
        if (!active) return;
        router.replace(getPostAuthPath(existingUser));
        return;
      }

      // Complete Google OAuth redirect when a Better Auth session cookie exists.
      try {
        const user = await completeSessionLogin("");
        if (!active) return;
        toast.success("Signed in successfully.");
        router.replace(getPostAuthPath(user));
        return;
      } catch {
        // No active session cookie; show login form.
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    void handleSession();
    return () => {
      active = false;
    };
  }, [router]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    setLoading(true);
    try {
      const user = await signInWithEmail(parsed.data);
      toast.success("Signed in successfully.");
      router.push(getPostAuthPath(user));
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to sign in."));
    } finally {
      setLoading(false);
    }
  }

  async function onGoogleSignIn() {
    setGoogleLoading(true);
    try {
      const callbackURL = `${window.location.origin}/login`;
      await beginGoogleSignIn(callbackURL);
    } catch (error) {
      toast.error(getErrorMessage(error, "Google sign-in is not available."));
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md shadow-card">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Log in to CareSync</CardTitle>
          <CardDescription>
            Access your role-specific dashboard, appointments, and profile settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {checkingSession ? (
            <p className="rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
              Checking your session...
            </p>
          ) : null}

          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading || googleLoading || checkingSession}>
              {loading ? "Signing in..." : "Log in"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => void onGoogleSignIn()}
            disabled={loading || googleLoading || checkingSession}
          >
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </Button>

          <p className="text-sm text-muted-foreground">
            New to CareSync?{" "}
            <Link href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
          <p className="text-xs text-muted-foreground">
            Demo admin: <span className="font-medium text-foreground">admin@caresync.com</span> /{" "}
            <span className="font-medium text-foreground">Admin@1234</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
