import { CONFIG } from "./config";
import type { SessionUser } from "./types";

const SESSION_EVENT = "wopaa:session";

function notifySessionChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(SESSION_EVENT));
}

function normalizeToken(token: string | null): string | null {
  if (!token || token === "undefined" || token === "null") return null;
  return token;
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const segment = token.split(".")[1];
    if (!segment) return null;
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "="
    );
    const decoded = JSON.parse(atob(padded)) as Record<string, unknown>;
    return decoded && typeof decoded === "object" ? decoded : null;
  } catch {
    return null;
  }
}

export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return normalizeToken(localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN));
};

export const getRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return normalizeToken(localStorage.getItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN));
};

export const getUserId = (): number | null => {
  const user = getSessionUser();
  return user?.id ?? null;
};

export const getSessionUser = (): SessionUser | null => {
  const token = getAccessToken();
  if (!token) return null;

  const payload = decodeJwtPayload(token);
  if (!payload) return null;

  const rawId = payload.sub ?? payload.id ?? payload.userId;
  const id = Number(rawId);
  if (!Number.isFinite(id) || id <= 0) return null;

  return {
    id,
    username:
      typeof payload.username === "string" ? payload.username : `member-${id}`,
    role: typeof payload.role === "string" ? payload.role : "user",
  };
};

export const setTokens = (
  accessToken?: string,
  refreshToken?: string
): void => {
  if (typeof window === "undefined") return;

  if (normalizeToken(accessToken ?? null)) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, accessToken as string);
  } else {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
  }

  if (normalizeToken(refreshToken ?? null)) {
    localStorage.setItem(
      CONFIG.STORAGE_KEYS.REFRESH_TOKEN,
      refreshToken as string
    );
  } else {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
  }

  notifySessionChange();
};

export const clearTokens = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
  notifySessionChange();
};

export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};

export { SESSION_EVENT };
