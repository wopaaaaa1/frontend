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
import { apiClient, ApiError } from "@/lib/api";
import { CONFIG } from "@/lib/config";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RegisterForm {
  username: string;
  password: string;
}

const INITIAL: RegisterForm = {
  username: "",
  password: "",
};

const inputClass =
  "h-10 rounded-lg border-sand-border bg-sand/70 text-espresso placeholder:text-espresso-muted/50 focus-visible:border-terracotta focus-visible:ring-terracotta/20";

function isDuplicateError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return /duplicate|already exists|unique/i.test(error.message);
  }
  return false;
}

export default function RegisterPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: false });
  const { signIn } = useAuth();

  const [form, setForm] = useState<RegisterForm>(INITIAL);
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

  const update = <K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const username = form.username.trim();

    if (username.length < 3) {
      setError("Choose a username with at least 3 characters.");
      return;
    }
    if (form.password.length < 6) {
      setError("Use a password with at least 6 characters.");
      return;
    }

    setPending(true);

    try {
      await apiClient<User>(CONFIG.ENDPOINTS.REGISTER, {
        method: "POST",
        skipRefresh: true,
        body: JSON.stringify({ username, password: form.password }),
      });

      await signIn(username, form.password);
      router.replace(`${CONFIG.ROUTES.DASHBOARD}?tab=profile`);
    } catch (caught) {
      if (isDuplicateError(caught)) {
        setError(
          "That username is already taken. Try another one."
        );
      } else {
        setError(
          caught instanceof Error
            ? caught.message
            : "We could not create your account. Please try again."
        );
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      description="One account for your bag, delivery addresses, and order history."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href={CONFIG.ROUTES.LOGIN}
            className="text-terracotta underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="reg-username" className="text-xs text-espresso-muted">
            Username *
          </Label>
          <Input
            id="reg-username"
            autoComplete="username"
            className={inputClass}
            value={form.username}
            onChange={(event) => update("username", event.target.value)}
            placeholder="your-handle"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-password" className="text-xs text-espresso-muted">
            Password *
          </Label>
          <Input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            placeholder="At least 6 characters"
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
          {pending ? "Setting things up…" : "Create account"}
        </Button>

        <p className="text-center text-[0.68rem] leading-relaxed text-espresso-muted">
          You can add your delivery profile after signing in.
        </p>
      </form>
    </AuthLayout>
  );
}
