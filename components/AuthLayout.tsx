import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CONFIG } from "@/lib/config";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-12 sm:px-8 lg:py-20">
      <Link
        href={CONFIG.ROUTES.HOME}
        className="mb-6 inline-flex h-9 items-center gap-2 rounded-full border border-sand-border px-4 text-xs text-espresso-muted transition-colors hover:border-clay hover:text-espresso"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Go back
      </Link>
      <div className="flex items-center">
        <div className="w-full">
          <h1 className="font-heading text-4xl leading-tight text-espresso sm:text-[2.7rem]">
            {title}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-espresso-muted">
            {description}
          </p>

          <div className="mt-8 rounded-2xl border border-sand-border bg-sand-elevated/40 p-5 sm:p-6">
            {children}
          </div>

          {footer && (
            <div className="mt-5 text-sm text-espresso-muted">{footer}</div>
          )}
        </div>
      </div>
    </div>
  );
}
