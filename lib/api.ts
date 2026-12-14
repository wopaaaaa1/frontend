import { CONFIG } from "./config";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "./auth";
import type { AuthTokens } from "./types";

interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
  /** Skip the automatic refresh-and-retry cycle (used by auth endpoints). */
  skipRefresh?: boolean;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status = 0, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

let refreshPromise: Promise<boolean> | null = null;
let redirecting = false;

function extractMessage(data: unknown, status: number): string {
  if (typeof data === "string" && data.trim()) return data;

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const message = record.message;

    if (Array.isArray(message) && message.length > 0) {
      return message.map((entry) => String(entry)).join(", ");
    }
    if (typeof message === "string" && message.trim()) {
      return message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
  }

  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to do that.";
  if (status === 404) return "We could not find what you were looking for.";
  if (status >= 500) return "The store service hit a snag. Please try again.";

  return "Something went wrong. Please try again.";
}

async function performRefresh(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.REFRESH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) return false;

    const data = (await response.json()) as AuthTokens;
    if (!data?.accessToken) return false;

    setTokens(data.accessToken, data.refreshToken ?? refreshToken);
    return true;
  } catch {
    return false;
  }
}

async function refreshOnce(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

function redirectToLogin(): void {
  if (typeof window === "undefined" || redirecting) return;
  if (window.location.pathname === CONFIG.ROUTES.LOGIN) return;

  redirecting = true;
  const next = `${window.location.pathname}${window.location.search}`;
  window.location.assign(
    `${CONFIG.ROUTES.LOGIN}?next=${encodeURIComponent(next)}`
  );
}

async function send<T>(
  endpoint: string,
  options: FetchOptions,
  allowRetry: boolean
): Promise<T> {
  const { requiresAuth = false, skipRefresh = false, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {};
  if (rest.body !== undefined && !(rest.body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }

  let token = getAccessToken();

  if (requiresAuth && !token && !skipRefresh && allowRetry) {
    const refreshed = await refreshOnce();
    if (refreshed) token = getAccessToken();
  }

  if (requiresAuth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
      ...rest,
      headers: {
        ...requestHeaders,
        ...(headers as Record<string, string> | undefined),
      },
    });
  } catch {
    throw new ApiError(
      "We could not reach the store service. Check your connection and try again.",
      0,
      "network_error"
    );
  }

  if (response.status === 401 && requiresAuth) {
    if (!skipRefresh && allowRetry && (await refreshOnce())) {
      return send<T>(endpoint, options, false);
    }

    clearTokens();
    redirectToLogin();
    throw new ApiError(
      "Your session has expired. Please sign in again.",
      401,
      "session_expired"
    );
  }

  const text = await response.text();
  let data: unknown = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      extractMessage(data, response.status),
      response.status,
      "http_error"
    );
  }

  // The auth service reports invalid credentials as HTTP 200 with an error body.
  if (
    data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    typeof (data as Record<string, unknown>).error === "string"
  ) {
    throw new ApiError(
      (data as Record<string, unknown>).error as string,
      response.status,
      "api_error"
    );
  }

  return (data ?? undefined) as T;
}

export async function apiClient<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  return send<T>(endpoint, options, true);
}

export function buildQuery(
  params: Record<string, string | number | boolean | null | undefined>
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}
