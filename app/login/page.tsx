"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { CONFIG } from "@/lib/config";
import { cn } from "@/lib/utils";

function safeNext(value: string | null): string {
  if (!value) return CONFIG.ROUTES.DASHBOARD;
  if (!value.startsWith("/") || value.startsWith("//")) {
    return CONFIG.ROUTES.DASHBOARD;
  }
  return value;
}

export default function LoginPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: false });
  const { signIn } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (isChecking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="size-5 animate-spin-slow text-terracotta" aria-hidden="true" />
        <span className="sr-only">Checking your session…</span>
      </div>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmed = username.trim();
    if (!trimmed || !password) {
      setError("Enter your username and password.");
      return;
    }

    setPending(true);
    try {
      await signIn(trimmed, password);
      const params = new URLSearchParams(window.location.search);
      router.replace(safeNext(params.get("next")));
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not sign you in. Please try again."
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to Wopaa"
      description="Pick up your bag, track an order, or adjust a delivery address."
      footer={
        <p>
          New here?{" "}
          <Link
            href={CONFIG.ROUTES.REGISTER}
            className="text-terracotta underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="login-username" className="text-xs text-espresso-muted">
            Username
          </Label>
          <Input
            id="login-username"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="h-11 rounded-lg border-sand-border bg-sand/70 text-espresso focus-visible:border-terracotta focus-visible:ring-terracotta/20"
            placeholder="your-handle"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="login-password" className="text-xs text-espresso-muted">
            Password
          </Label>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11 rounded-lg border-sand-border bg-sand/70 text-espresso focus-visible:border-terracotta focus-visible:ring-terracotta/20"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <p
            role="alert"
            className={cn(
              "rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs leading-relaxed text-destructive"
            )}
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-full bg-terracotta text-sm text-sand transition-colors hover:bg-terracotta-deep"
        >
          {pending && <LoaderCircle className="size-4 animate-spin-slow" aria-hidden="true" />}
          {pending ? "Signing in…" : "Sign in"}
        </Button>

        <p className="text-center text-[0.68rem] leading-relaxed text-espresso-muted">
          Sessions are kept in this browser and refresh automatically.
        </p>
      </form>
    </AuthLayout>
  );
}
