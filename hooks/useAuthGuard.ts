"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { CONFIG } from "@/lib/config";

interface AuthGuardOptions {
  requireAuth?: boolean;
}

export function useAuthGuard({ requireAuth = true }: AuthGuardOptions = {}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (requireAuth && !isAuthenticated) {
      router.replace(CONFIG.ROUTES.LOGIN);
    } else if (!requireAuth && isAuthenticated) {
      router.replace(CONFIG.ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, isLoading, requireAuth, router]);

  return { isChecking: isLoading };
}