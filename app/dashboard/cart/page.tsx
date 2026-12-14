"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { CONFIG } from "@/lib/config";
import { calculateTotals } from "@/lib/checkout";
import { describeCartItem } from "@/lib/cart-store";
import { formatMoney } from "@/lib/format";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useCart } from "@/hooks/useCart";

export default function CartPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });
  const {
    status,
    error,
    items,
    count,
    subtotalCents,
    update,
    remove,
    clear,
  } = useCart();
  const [pendingIds, setPendingIds] = useState<Set<number>>(new Set());
  const [actionError, setActionError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const totals = calculateTotals(subtotalCents);
  const currency = items[0]?.variant.currency || "USD";

  const runItemAction = async (
    itemId: number,
    action: () => Promise<void>
  ) => {
    setPendingIds((current) => new Set(current).add(itemId));
    setActionError(null);
    try {
      await action();
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : "We could not update your bag. Please try again."
      );
    } finally {
      setPendingIds((current) => {
        const next = new Set(current);
        next.delete(itemId);
        return next;
      });
    }
  };

  if (isChecking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3">
        <LoaderCircle
          className="size-5 animate-spin-slow text-terracotta"
          aria-hidden="true"
        />
        <p className="text-sm text-espresso-muted">Verifying your session…</p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-16 pt-8 sm:px-8 lg:px-10 lg:pt-12">
      <Link
        href={CONFIG.ROUTES.DASHBOARD}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-espresso-muted transition-colors hover:text-espresso"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Continue shopping
      </Link>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.24em] text-terracotta">
            Your selection
          </p>
          <h1 className="mt-2 font-heading text-4xl text-espresso sm:text-5xl">
            Shopping bag
          </h1>
        </div>
        {items.length > 0 && (
          <span className="pb-1 text-sm text-espresso-muted">
            {count} {count === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      {(error || actionError) && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {actionError || error}
        </p>
      )}

      {status === "loading" && items.length === 0 ? (
        <div className="mt-10 grid min-h-[340px] place-items-center rounded-2xl border border-sand-border bg-sand-elevated/30">
          <div className="flex items-center gap-3 text-sm text-espresso-muted">
            <LoaderCircle
              className="size-5 animate-spin-slow text-terracotta"
              aria-hidden="true"
            />
            Loading your bag…
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 flex min-h-[390px] flex-col items-center justify-center rounded-2xl border border-dashed border-sand-border bg-sand-elevated/20 px-6 text-center">
          <div className="grid size-14 place-items-center rounded-full border border-sand-border bg-sand-elevated/60">
            <ShoppingBag
              className="size-6 text-terracotta"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-5 font-heading text-2xl text-espresso">
            Your bag is empty
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-espresso-muted">
            Browse the catalogue and add something considered for your space.
          </p>
          <Link
            href={CONFIG.ROUTES.DASHBOARD}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-terracotta px-6 text-sm font-medium text-sand transition-colors hover:bg-terracotta-deep"
          >
            Explore the collection
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-label="Cart items">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[0.65rem] uppercase tracking-[0.18em] text-espresso-muted">
                Items
              </p>
              <button
                type="button"
                disabled={clearing}
                onClick={async () => {
                  setClearing(true);
                  setActionError(null);
                  try {
                    await clear();
                  } catch (caught) {
                    setActionError(
                      caught instanceof Error
                        ? caught.message
                        : "We could not clear your bag."
                    );
                  } finally {
                    setClearing(false);
                  }
                }}
                className="text-xs text-espresso-muted underline-offset-4 transition-colors hover:text-destructive hover:underline disabled:opacity-50"
              >
                {clearing ? "Clearing…" : "Clear bag"}
              </button>
            </div>

            <ul className="divide-y divide-sand-border rounded-2xl border border-sand-border bg-sand-elevated/30 px-5 sm:px-6">
              {items.map((item) => {
                const pending = pendingIds.has(item.id);
                const stock = Number(item.variant.stock_quantity ?? 0);
                return (
                  <li
                    key={item.id}
                    className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 py-5 sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:gap-5"
                  >
                    <div className="grid aspect-square place-items-center rounded-xl border border-sand-border bg-sand-deep/70">
                      <ShoppingBag
                        className="size-7 text-clay/80"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={CONFIG.ROUTES.DASHBOARD}
                        className="line-clamp-2 text-sm font-medium text-espresso transition-colors hover:text-terracotta-deep sm:text-base"
                      >
                        {item.product.title}
                      </Link>
                      <p className="mt-1 text-xs text-espresso-muted">
                        {describeCartItem(item)}
                      </p>
                      <p className="mt-2 text-sm font-medium text-espresso">
                        {formatMoney(
                          item.variant.price_cents,
                          item.variant.currency
                        )}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <p className="min-w-20 text-right text-sm font-semibold text-espresso">
                        {formatMoney(
                          item.line_total_cents,
                          item.variant.currency
                        )}
                      </p>
                      <div className="flex items-center rounded-full border border-sand-border bg-sand/40 p-1">
                        <button
                          type="button"
                          disabled={pending || item.quantity <= 1}
                          aria-label={`Decrease ${item.product.title} quantity`}
                          onClick={() =>
                            void runItemAction(item.id, () =>
                              update(item.id, item.quantity - 1)
                            )
                          }
                          className="grid size-8 place-items-center rounded-full text-espresso-muted transition-colors hover:bg-sand-elevated hover:text-espresso disabled:opacity-35"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span
                          className="min-w-8 text-center text-sm font-medium text-espresso"
                          aria-label={`Quantity ${item.quantity}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={
                            pending ||
                            (stock > 0 && item.quantity >= stock)
                          }
                          aria-label={`Increase ${item.product.title} quantity`}
                          onClick={() =>
                            void runItemAction(item.id, () =>
                              update(item.id, item.quantity + 1)
                            )
                          }
                          className="grid size-8 place-items-center rounded-full text-espresso-muted transition-colors hover:bg-sand-elevated hover:text-espresso disabled:opacity-35"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={`Remove ${item.product.title}`}
                        onClick={() =>
                          void runItemAction(item.id, () => remove(item.id))
                        }
                        className="inline-flex items-center gap-1 text-xs text-espresso-muted transition-colors hover:text-destructive disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className="rounded-2xl border border-sand-border bg-sand-elevated/40 p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-heading text-2xl text-espresso">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between text-espresso-muted">
                <dt>Subtotal</dt>
                <dd>{formatMoney(totals.subtotalCents, currency)}</dd>
              </div>
              <div className="flex items-center justify-between text-espresso-muted">
                <dt>Shipping</dt>
                <dd>
                  {totals.shippingCents === 0
                    ? "Free"
                    : formatMoney(totals.shippingCents, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-espresso-muted">
                <dt>Estimated tax</dt>
                <dd>{formatMoney(totals.taxCents, currency)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-sand-border pt-4 font-medium text-espresso">
                <dt>Total</dt>
                <dd className="text-lg">
                  {formatMoney(totals.totalCents, currency)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => router.push(`${CONFIG.ROUTES.DASHBOARD}?tab=profile`)}
              className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-terracotta text-sm font-medium text-sand transition-colors hover:bg-terracotta-deep"
            >
              Continue to checkout
            </button>
            <p className="mt-3 text-center text-[0.68rem] leading-relaxed text-espresso-muted">
              Add or confirm a delivery address before placing your order.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}