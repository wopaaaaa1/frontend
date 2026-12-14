"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import {CONFIG} from "@/lib/config"

interface AuthGuardOptions {
  requireAuth?: boolean;
}

export function useAuthGuard({ requireAuth = true }: AuthGuardOptions = {}) {
  const router = useRouter();
  const [isChecking] = useState(() => {
    const userIsAuth = isAuthenticated();
    return (requireAuth && userIsAuth) || (!requireAuth && !userIsAuth);
  });

  useEffect(() => {
    const userIsAuth = isAuthenticated();

    if (requireAuth && !userIsAuth) {
      router.replace(CONFIG.ROUTES.LOGIN);
    } else if (!requireAuth && userIsAuth) {
      router.replace(CONFIG.ROUTES.DASHBOARD);
    }
  }, [requireAuth, router]);

  return { isChecking };
}