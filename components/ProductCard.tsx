"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONFIG } from "@/lib/config";
import { formatMoney, parseAttributes, describeAttributes } from "@/lib/format";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { VariantSelector } from "./VariantSelector";
import type { CatalogueProduct } from "@/lib/types";

interface ProductCardProps {
  product: CatalogueProduct;
  index?: number;
  className?: string;
  priorityLabel?: string;
}

const PALETTES = [
  {
    from: "#E4C7AC",
    to: "#C08A61",
    accent: "#8E4F2E",
    label: "Terracotta",
  },
  {
    from: "#E8DDC7",
    to: "#CBB58E",
    accent: "#6F7150",
    label: "Oat & Olive",
  },
  {
    from: "#DCC9B4",
    to: "#A97C54",
    accent: "#5C473B",
    label: "Clay",
  },
  {
    from: "#EADFCE",
    to: "#C7A47C",
    accent: "#824728",
    label: "Sandstone",
  },
];

function StockLine({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-destructive">
        <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />
        Sold out
      </p>
    );
  }

  if (stock <= 5) {
    return (
      <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-terracotta-deep">
        <span className="size-1.5 rounded-full bg-terracotta" aria-hidden="true" />
        Only {stock} left
      </p>
    );
  }

  return (
    <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-olive">
      <span className="size-1.5 rounded-full bg-olive" aria-hidden="true" />
      In stock
    </p>
  );
}

export function ProductCard({
  product,
  index = 0,
  className,
  priorityLabel,
}: ProductCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { add } = useCart();

  const inStockVariants = useMemo(
    () => product.variants.filter((variant) => Number(variant.stock_quantity) > 0),
    [product.variants]
  );

  const initialVariant =
    inStockVariants[0] ?? product.variants[0] ?? null;

  const [selectedId, setSelectedId] = useState<number | null>(
    initialVariant?.id ?? null
  );
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<"added" | "error" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 1800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const selected =
    product.variants.find((variant) => variant.id === selectedId) ??
    initialVariant;

  const palette = PALETTES[index % PALETTES.length];
  const stock = Number(selected?.stock_quantity ?? 0);
  const attributes = selected ? parseAttributes(selected.attributes) : {};
  const detailLabel = describeAttributes(attributes);

  const handleAdd = async () => {
    if (!selected) return;
    setError(null);

    if (!isAuthenticated) {
      router.push(
        `${CONFIG.ROUTES.LOGIN}?next=${encodeURIComponent(CONFIG.ROUTES.DASHBOARD)}`
      );
      return;
    }

    setPending(true);
    try {
      await add(selected.id, 1);
      setFeedback("added");
    } catch (caught) {
      setFeedback("error");
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not add that to your bag."
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <article
      className={cn(
        "lift group/card flex flex-col overflow-hidden rounded-2xl border border-sand-border bg-sand-elevated/45 transition-colors duration-300 hover:border-white/25",
        className
      )}
    >
      <div
        className="relative aspect-[5/4] overflow-hidden"
        style={{
          background: `radial-gradient(120% 110% at 20% 15%, ${palette.from} 0%, ${palette.to} 58%, ${palette.accent} 130%)`,
        }}
        aria-hidden="true"
      >
        <img
          src={`/products/${product.slug}.webp`}
          alt=""
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.04]"
        />

        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-sand/85 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.2em] text-espresso backdrop-blur">
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: palette.accent }}
          />
          {product.category?.name ?? "Studio"}
        </div>

        {priorityLabel && (
          <span className="absolute right-4 top-4 rounded-full border border-white/40 bg-espresso/25 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.2em] text-sand backdrop-blur">
            {priorityLabel}
          </span>
        )}

        <span className="absolute bottom-3 right-4 text-[0.55rem] uppercase tracking-[0.22em] text-sand/80">
          {palette.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-heading text-lg leading-snug text-espresso">
              {product.title}
            </h3>
            {product.description && (
              <p className="mt-1 line-clamp-2 text-[0.8rem] leading-relaxed text-espresso-muted">
                {product.description}
              </p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <p className="font-numeric text-base font-medium text-espresso">
              {selected
                ? formatMoney(selected.price_cents, selected.currency)
                : "—"}
            </p>
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-espresso-muted">
              {detailLabel}
            </p>
          </div>
        </div>

        <VariantSelector
          variants={product.variants}
          selectedId={selected?.id ?? null}
          onChange={setSelectedId}
          label={Object.keys(attributes)[0] ?? "Option"}
          compact
        />

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-sand-border/70 pt-3">
          <StockLine stock={stock} />

          <button
            type="button"
            onClick={handleAdd}
            disabled={pending || stock <= 0}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-300",
              feedback === "added"
                ? "bg-olive text-sand"
                : "bg-terracotta text-sand hover:bg-terracotta-deep",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            {pending ? (
              <LoaderCircle className="size-3.5 animate-spin-slow" aria-hidden="true" />
            ) : feedback === "added" ? (
              <span aria-hidden="true">✓</span>
            ) : (
              <Plus className="size-3.5" aria-hidden="true" />
            )}
            {pending
              ? "Adding"
              : feedback === "added"
                ? "In your bag"
                : stock <= 0
                  ? "Sold out"
                  : "Add to bag"}
          </button>
        </div>

        {error && (
          <p role="alert" className="text-[0.7rem] leading-relaxed text-destructive">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
