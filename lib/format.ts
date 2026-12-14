import type { AttributeMap, ProductVariant } from "./types";

const DEFAULT_CURRENCY = "USD";

export function formatMoney(
  cents: number | null | undefined,
  currency: string = DEFAULT_CURRENCY
): string {
  const amount = Number.isFinite(cents) ? Number(cents) : 0;
  const code = (currency || DEFAULT_CURRENCY).toUpperCase();
  const whole = amount % 100 === 0;

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    }).format(amount / 100);
  } catch {
    return `${code} ${(amount / 100).toFixed(whole ? 0 : 2)}`;
  }
}

export function formatPriceRange(variants: ProductVariant[]): string {
  if (!variants.length) return "—";

  const prices = variants
    .map((variant) => Number(variant.price_cents))
    .filter((price) => Number.isFinite(price));

  if (!prices.length) return "—";

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const currency = variants[0]?.currency || DEFAULT_CURRENCY;

  if (min === max) return formatMoney(min, currency);
  return `${formatMoney(min, currency)} – ${formatMoney(max, currency)}`;
}

export function parseAttributes(
  value: ProductVariant["attributes"] | string | null | undefined
): AttributeMap {
  if (!value) return {};

  if (typeof value === "object") {
    const entries = Object.entries(value)
      .filter(([, raw]) => raw !== null && raw !== undefined)
      .map(([key, raw]) => [key, String(raw)] as const);
    return Object.fromEntries(entries);
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const entries = Object.entries(parsed as Record<string, unknown>)
        .filter(([, raw]) => raw !== null && raw !== undefined)
        .map(([key, raw]) => [key, String(raw)] as const);
      return Object.fromEntries(entries);
    }
  } catch {
    // Fall through to the raw label below.
  }

  return { Variant: value };
}

export function describeAttributes(attributes: AttributeMap): string {
  const values = Object.values(attributes).filter(Boolean);
  return values.length ? values.join(" / ") : "Standard";
}

export function attributePairs(
  attributes: AttributeMap
): Array<{ key: string; value: string }> {
  return Object.entries(attributes).map(([key, value]) => ({ key, value }));
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function humanizeStatus(status: string | null | undefined): string {
  if (!status) return "Unknown";
  return status
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function orderStatusClasses(status: string | null | undefined): string {
  switch ((status ?? "").toLowerCase()) {
    case "paid":
    case "delivered":
      return "bg-olive/15 text-olive border-olive/30";
    case "processing":
    case "shipped":
      return "bg-clay/25 text-terracotta-deep border-terracotta/30";
    case "pending":
      return "bg-sand-deep/70 text-espresso-muted border-sand-border";
    case "cancelled":
    case "refunded":
    case "failed":
      return "bg-destructive/10 text-destructive border-destructive/25";
    case "succeeded":
      return "bg-olive/15 text-olive border-olive/30";
    case "initiated":
      return "bg-clay/20 text-terracotta-deep border-terracotta/25";
    default:
      return "bg-sand-deep/70 text-espresso-muted border-sand-border";
  }
}

export function pluralize(
  count: number,
  singular: string,
  plural?: string
): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

export function initials(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
