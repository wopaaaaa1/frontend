"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatDate,
  formatMoney,
  humanizeStatus,
  orderStatusClasses,
} from "@/lib/format";
import type { Order } from "@/lib/types";

interface OrderCardProps {
  order: Order;
  className?: string;
}

function StatusBadge({
  status,
  kind = "order",
}: {
  status: string | null | undefined;
  kind?: "order" | "payment";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.16em]",
        orderStatusClasses(status)
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {kind === "payment" ? `Payment · ${humanizeStatus(status)}` : humanizeStatus(status)}
    </span>
  );
}

export function OrderCard({ order, className }: OrderCardProps) {
  const [open, setOpen] = useState(false);
  const items = order.items ?? [];
  const currency = order.currency || "USD";
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border border-sand-border bg-sand-elevated/40 transition-colors duration-300 hover:border-clay/60",
        className
      )}
    >
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg text-espresso">
              {order.order_number}
            </h3>
            <p className="mt-0.5 text-xs text-espresso-muted">
              Placed {formatDate(order.created_at)} · {itemCount}{" "}
              {itemCount === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <p className="font-numeric text-lg text-espresso">
              {formatMoney(order.total_cents, currency)}
            </p>
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.payment?.status ?? "initiated"} kind="payment" />
          {order.is_demo && (
            <span className="rounded-full border border-sand-border bg-sand px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-espresso-muted">
              Sample order
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={`order-${order.id}-details`}
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sand-border bg-sand/60 px-3 py-1.5 text-xs text-espresso-muted transition-colors hover:border-clay hover:text-espresso"
        >
          <ChevronDown
            className={cn(
              "size-3.5 transition-transform duration-300",
              open && "rotate-180"
            )}
            aria-hidden="true"
          />
          {open ? "Hide details" : "View details"}
        </button>
      </div>

      {open && (
        <div
          id={`order-${order.id}-details`}
          className="border-t border-sand-border bg-sand/45 px-4 pb-5 pt-4 sm:px-5 animate-fade"
        >
          {items.length === 0 ? (
            <p className="text-sm text-espresso-muted">
              No line items were recorded for this order.
            </p>
          ) : (
            <ul className="divide-y divide-sand-border/70">
              {items.map((item) => (
                <li
                  key={`${item.id}-${item.sku_snapshot}`}
                  className="flex items-start justify-between gap-4 py-2.5 first:pt-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-espresso">
                      {item.product_title_snapshot}
                    </p>
                    <p className="text-[0.68rem] uppercase tracking-[0.14em] text-espresso-muted">
                      {item.sku_snapshot} · {item.quantity} ×{" "}
                      <span className="font-numeric">
                        {formatMoney(item.unit_price_cents, currency)}
                      </span>
                    </p>
                  </div>
                  <p className="shrink-0 font-numeric text-sm text-espresso">
                    {formatMoney(item.line_total_cents, currency)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <dl className="mt-4 space-y-1.5 border-t border-sand-border/70 pt-3 text-xs text-espresso-muted">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="font-numeric">
                {formatMoney(order.subtotal_cents, currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd className="font-numeric">
                {order.shipping_cents === 0
                  ? "Free"
                  : formatMoney(order.shipping_cents, currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Tax</dt>
              <dd className="font-numeric">
                {formatMoney(order.tax_cents, currency)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-sand-border/70 pt-2 text-sm text-espresso">
              <dt>Total</dt>
              <dd className="font-numeric">
                {formatMoney(order.total_cents, currency)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 grid gap-3 text-xs text-espresso-muted sm:grid-cols-2">
            {order.shipping_address && (
              <div>
                <p className="text-[0.6rem] uppercase tracking-[0.2em] text-espresso">
                  Ships to
                </p>
                <p className="mt-1 leading-relaxed">
                  {order.shipping_address.recipient_name}
                  <br />
                  {order.shipping_address.line1}
                  {order.shipping_address.line2 ? (
                    <>
                      <br />
                      {order.shipping_address.line2}
                    </>
                  ) : null}
                  <br />
                  {order.shipping_address.city}
                  {order.shipping_address.state_province
                    ? `, ${order.shipping_address.state_province}`
                    : ""}{" "}
                  {order.shipping_address.postal_code}
                  <br />
                  {order.shipping_address.country_code}
                </p>
              </div>
            )}
            {order.payment && (
              <div>
                <p className="text-[0.6rem] uppercase tracking-[0.2em] text-espresso">
                  Payment
                </p>
                <p className="mt-1 leading-relaxed">
                  {humanizeStatus(order.payment.provider)}
                  <br />
                  <span className="font-numeric">
                    {formatMoney(order.payment.amount_cents, order.payment.currency)}
                  </span>
                  <br />
                  {order.payment.provider_transaction_id ?? "No reference"}
                </p>
              </div>
            )}
          </div>

          {order.notes && (
            <p className="mt-4 border-l-2 border-clay/60 pl-3 text-xs italic leading-relaxed text-espresso-muted">
              “{order.notes}”
            </p>
          )}
        </div>
      )}
    </article>
  );
}
