import { apiClient } from "./api";
import { clearTokens, getSessionUser, SESSION_EVENT, setTokens } from "./auth";
import { CONFIG } from "./config";
import type { AuthTokens, SessionUser } from "./types";

export interface SessionSnapshot {
  user: SessionUser | null;
  ready: boolean;
}

const SERVER_SNAPSHOT: SessionSnapshot = { user: null, ready: false };

let snapshot: SessionSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();
let initialized = false;

function emit(): void {
  for (const listener of listeners) listener();
}

function sync(): void {
  const user = getSessionUser();
  const next: SessionSnapshot = { user, ready: true };
  if (next.user?.id === snapshot.user?.id && next.ready === snapshot.ready) return;
  snapshot = next;
  emit();
}

export function initSession(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  window.addEventListener(SESSION_EVENT, sync);
  window.addEventListener("storage", sync);
  sync();
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSessionSnapshot(): SessionSnapshot {
  return snapshot;
}

export function getServerSessionSnapshot(): SessionSnapshot {
  return SERVER_SNAPSHOT;
}

export async function signIn(
  username: string,
  password: string
): Promise<SessionUser> {
  const data = await apiClient<AuthTokens>(CONFIG.ENDPOINTS.LOGIN, {
    method: "POST",
    skipRefresh: true,
    body: JSON.stringify({ username, password }),
  });

  if (!data?.accessToken) {
    throw new Error("We could not start your session. Please try again.");
  }

  setTokens(data.accessToken, data.refreshToken);

  const user = getSessionUser();
  if (!user) {
    throw new Error("Your session could not be verified. Please try again.");
  }

  snapshot = { user, ready: true };
  emit();
  return user;
}

export async function signOut(): Promise<void> {
  const current = snapshot.user ?? getSessionUser();

  if (current) {
    try {
      await apiClient(CONFIG.ENDPOINTS.LOGOUT, {
        method: "POST",
        requiresAuth: true,
        skipRefresh: true,
        body: JSON.stringify({ userId: current.id }),
      });
    } catch {
      // Logging out locally is still the right outcome if the API is unavailable.
    }
  }

  clearTokens();
  snapshot = { user: null, ready: true };
  emit();
}
