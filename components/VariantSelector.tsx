"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  attributePairs,
  describeAttributes,
  formatMoney,
  parseAttributes,
} from "@/lib/format";
import type { ProductVariant } from "@/lib/types";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedId: number | null;
  onChange: (variantId: number) => void;
  label?: string;
  className?: string;
  compact?: boolean;
}

export function VariantSelector({
  variants,
  selectedId,
  onChange,
  label = "Finish",
  className,
  compact = false,
}: VariantSelectorProps) {
  const options = useMemo(
    () =>
      variants.map((variant) => {
        const attributes = parseAttributes(variant.attributes);
        return {
          variant,
          detail: attributePairs(attributes)
            .map((entry) => `${entry.key}: ${entry.value}`)
            .join(", "),
          label: describeAttributes(attributes),
          soldOut: Number(variant.stock_quantity) <= 0,
        };
      }),
    [variants]
  );

  if (!variants.length) return null;

  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-2 text-[0.6rem] uppercase tracking-[0.28em] text-espresso-muted">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {options.map(({ variant, detail, label: optionLabel, soldOut }) => {
          const selected = variant.id === selectedId;

          return (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${optionLabel}${soldOut ? " (sold out)" : ""}, ${formatMoney(
                variant.price_cents,
                variant.currency
              )}`}
              title={soldOut ? `${detail} — sold out` : detail}
              disabled={soldOut}
              onClick={() => onChange(variant.id)}
              className={cn(
                "group/variant inline-flex items-center gap-2 rounded-full border px-3 text-left transition-all duration-300",
                compact ? "h-8 text-xs" : "h-9 text-[0.8rem]",
                selected
                  ? "border-terracotta bg-terracotta text-sand shadow-[0_10px_22px_-16px_rgba(158,90,54,0.9)]"
                  : "border-sand-border bg-sand/60 text-espresso-muted hover:border-clay hover:text-espresso",
                soldOut &&
                  "cursor-not-allowed border-dashed opacity-45 hover:border-sand-border hover:text-espresso-muted"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  selected
                    ? "bg-sand"
                    : "bg-clay/70 group-hover/variant:bg-terracotta",
                  soldOut && "bg-espresso-muted/40"
                )}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{optionLabel}</span>
              {!compact && (
                <span
                  className={cn(
                    "font-numeric text-[0.7rem] tabular-nums",
                    selected ? "text-sand/80" : "text-espresso-muted/80"
                  )}
                >
                  {formatMoney(variant.price_cents, variant.currency)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
