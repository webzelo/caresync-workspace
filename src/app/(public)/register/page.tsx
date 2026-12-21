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
  getErrorMessage,
  getPostAuthPath,
  signUpSchema,
  signUpWithEmail,
} from "@/lib/auth/auth-client";
import { getStoredToken } from "@/lib/auth/session";

type RegisterRole = "USER" | "OPERATOR";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegisterRole>("USER");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (getStoredToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signUpSchema.safeParse({ name, email, password, role, image });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    setLoading(true);
    try {
      const user = await signUpWithEmail(parsed.data);
      toast.success("Account created successfully.");
      router.push(getPostAuthPath(user));
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to create your account."));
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
      <Card className="w-full max-w-lg shadow-card">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Create your CareSync account</CardTitle>
          <CardDescription>
            Register as a patient or doctor/operator to access CareSync services.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="name">
                Full name
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                autoComplete="new-password"
                required
              />
              <p className="text-xs text-muted-foreground">
                Minimum 6 characters, with at least one uppercase and one lowercase letter.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="role">
                Register as
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as RegisterRole)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="USER">Patient</option>
                <option value="OPERATOR">Doctor / Operator</option>
              </select>
              <p className="text-xs text-muted-foreground">
                Admin accounts are managed by CareSync administrators.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="image">
                Profile image URL <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/your-photo.jpg"
                autoComplete="url"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading || googleLoading}>
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => void onGoogleSignIn()}
            disabled={loading || googleLoading}
          >
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Google sign-in creates a patient account by default. Doctors/operators should register with the form above to select the correct role.
          </p>

          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
