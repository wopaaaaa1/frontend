import { CONFIG } from "./config";
import type { LocalOrderRecord } from "./types";

export interface LocalCartLine {
  variant_id: number;
  quantity: number;
}

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string, fallback: T): T {
  const store = storage();
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked; the app still works for this session.
  }
}

function cartKey(userId: number | null): string {
  return `${CONFIG.STORAGE_KEYS.LOCAL_CART}.${userId ?? "guest"}`;
}

function ordersKey(userId: number | null): string {
  return `${CONFIG.STORAGE_KEYS.LOCAL_ORDERS}.${userId ?? "guest"}`;
}

export function readLocalCart(userId: number | null): LocalCartLine[] {
  const raw = readJson<unknown>(cartKey(userId), []);
  if (!Array.isArray(raw)) return [];

  return raw
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const record = entry as Record<string, unknown>;
      const variantId = Number(record.variant_id);
      const quantity = Number(record.quantity);
      if (!Number.isFinite(variantId) || variantId <= 0) return null;
      if (!Number.isFinite(quantity) || quantity <= 0) return null;
      return { variant_id: variantId, quantity: Math.floor(quantity) };
    })
    .filter((entry): entry is LocalCartLine => entry !== null);
}

export function writeLocalCart(
  userId: number | null,
  lines: LocalCartLine[]
): void {
  writeJson(
    cartKey(userId),
    lines.filter((line) => line.quantity > 0)
  );
}

export function readLocalOrders(userId: number | null): LocalOrderRecord[] {
  const raw = readJson<unknown>(ordersKey(userId), []);
  if (!Array.isArray(raw)) return [];

  return raw.filter((entry): entry is LocalOrderRecord => {
    if (!entry || typeof entry !== "object") return false;
    const record = entry as Record<string, unknown>;
    return (
      record.is_demo === true &&
      !!record.order &&
      typeof record.order === "object" &&
      Array.isArray(record.items)
    );
  });
}

export function appendLocalOrder(
  userId: number | null,
  record: LocalOrderRecord
): void {
  const existing = readLocalOrders(userId);
  writeJson(ordersKey(userId), [record, ...existing].slice(0, 40));
}
