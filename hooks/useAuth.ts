"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  getServerSessionSnapshot,
  getSessionSnapshot,
  initSession,
  signIn,
  signOut,
  subscribeSession,
} from "@/lib/session-store";

export function useAuth() {
  const snapshot = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getServerSessionSnapshot
  );

  useEffect(() => {
    initSession();
  }, []);

  return {
    user: snapshot.user,
    ready: snapshot.ready,
    isLoading: !snapshot.ready,
    isAuthenticated: !!snapshot.user,
    signIn,
    signOut,
  };
}
