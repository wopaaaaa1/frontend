import { apiClient } from "./api";
import { CONFIG } from "./config";
import { appendLocalOrder } from "./local-store";
import type {
  Address,
  CheckoutTotals,
  Customer,
  HydratedCartItem,
  Order,
  OrderItem,
  Payment,
  PaymentStatus,
} from "./types";

export const PAYMENT_PROVIDERS = [
  {
    id: "card",
    label: "Card (simulated)",
    description: "Charge a saved card through the sandbox processor.",
  },
  {
    id: "paypal",
    label: "PayPal (simulated)",
    description: "Approve the payment in a simulated PayPal window.",
  },
  {
    id: "cash_on_delivery",
    label: "Cash on delivery",
    description: "Pay the courier when your parcel arrives.",
  },
] as const;

export type PaymentProviderId = (typeof PAYMENT_PROVIDERS)[number]["id"];

export function calculateTotals(subtotalCents: number): CheckoutTotals {
  const subtotal = Math.max(0, Math.round(subtotalCents));
  const shipping =
    subtotal === 0 || subtotal >= CONFIG.SHIPPING.FREE_THRESHOLD_CENTS
      ? 0
      : CONFIG.SHIPPING.STANDARD_CENTS;
  const tax = Math.round(subtotal * CONFIG.SHIPPING.TAX_RATE);

  return {
    subtotalCents: subtotal,
    shippingCents: shipping,
    taxCents: tax,
    totalCents: subtotal + shipping + tax,
  };
}

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `WP-${stamp}-${random}`;
}

export interface PlaceOrderInput {
  userId: number;
  customer: Customer;
  items: HydratedCartItem[];
  shippingAddress: Address | null;
  billingAddress: Address | null;
  provider: PaymentProviderId | string;
  notes?: string;
  demo?: boolean;
}

export interface PlacedOrder {
  order: Order;
  items: OrderItem[];
  payment: Payment | null;
  demo: boolean;
}

function snapshotItems(
  items: HydratedCartItem[],
  orderId: number,
  demo: boolean
): OrderItem[] {
  return items.map((item, index) => ({
    id: demo ? -(index + 1) : 0,
    order_id: orderId,
    variant_id: item.variant_id,
    product_title_snapshot: item.product.title,
    sku_snapshot: item.variant.sku,
    unit_price_cents: item.variant.price_cents,
    quantity: item.quantity,
    line_total_cents: item.variant.price_cents * item.quantity,
  }));
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlacedOrder> {
  const {
    userId,
    customer,
    items,
    shippingAddress,
    billingAddress,
    provider,
    notes,
    demo = false,
  } = input;

  if (!items.length) {
    throw new Error("Your bag is empty.");
  }

  const subtotal = items.reduce(
    (total, item) => total + item.variant.price_cents * item.quantity,
    0
  );
  const totals = calculateTotals(subtotal);
  const currency = items[0]?.variant.currency || "USD";
  const orderNumber = generateOrderNumber();
  const paymentSucceeded = provider !== "cash_on_delivery";
  const status = paymentSucceeded ? "paid" : "pending";
  const now = new Date().toISOString();

  if (demo) {
    const orderId = -Math.floor(Date.now() % 1_000_000_000);
    const orderItems = snapshotItems(items, orderId, true);

    const payment: Payment = {
      id: orderId - 1,
      order_id: orderId,
      provider: String(provider),
      provider_transaction_id: `SIM-${orderNumber}`,
      amount_cents: totals.totalCents,
      currency,
      status: (paymentSucceeded ? "succeeded" : "initiated") as PaymentStatus,
      paid_at: paymentSucceeded ? now : null,
    };

    const order: Order = {
      id: orderId,
      order_number: orderNumber,
      customer_id: customer.id,
      shipping_address_id: shippingAddress?.id ?? null,
      billing_address_id: billingAddress?.id ?? null,
      status,
      subtotal_cents: totals.subtotalCents,
      shipping_cents: totals.shippingCents,
      tax_cents: totals.taxCents,
      total_cents: totals.totalCents,
      currency,
      notes: notes?.trim() || null,
      created_at: now,
      is_demo: true,
      items: orderItems,
      payment,
      shipping_address: shippingAddress,
      billing_address: billingAddress,
    };

    appendLocalOrder(userId, {
      order,
      items: orderItems,
      payment,
      shipping_address: shippingAddress,
      billing_address: billingAddress,
      is_demo: true,
      saved_at: now,
    });

    return { order, items: orderItems, payment, demo: true };
  }

  const created = await apiClient<Order>(CONFIG.ENDPOINTS.ORDERS, {
    method: "POST",
    requiresAuth: true,
    body: JSON.stringify({
      order_number: orderNumber,
      customer_id: customer.id,
      shipping_address_id: shippingAddress?.id ?? null,
      billing_address_id: billingAddress?.id ?? null,
      status,
      subtotal_cents: totals.subtotalCents,
      shipping_cents: totals.shippingCents,
      tax_cents: totals.taxCents,
      total_cents: totals.totalCents,
      currency,
      notes: notes?.trim() || null,
    }),
  });

  if (!created?.id) {
    throw new Error("The order could not be created. Please try again.");
  }

  const orderItems = await Promise.all(
    items.map((item) =>
      apiClient<OrderItem>(CONFIG.ENDPOINTS.ORDER_DETAILS, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          order_id: created.id,
          variant_id: item.variant_id,
          product_title_snapshot: item.product.title,
          sku_snapshot: item.variant.sku,
          unit_price_cents: item.variant.price_cents,
          quantity: item.quantity,
          line_total_cents: item.variant.price_cents * item.quantity,
        }),
      })
    )
  );

  const payment = await apiClient<Payment>(CONFIG.ENDPOINTS.PAYMENTS, {
    method: "POST",
    requiresAuth: true,
    body: JSON.stringify({
      order_id: created.id,
      provider: String(provider),
      provider_transaction_id: `SIM-${orderNumber}`,
      amount_cents: totals.totalCents,
      currency,
      status: paymentSucceeded ? "succeeded" : "initiated",
      paid_at: paymentSucceeded ? now : null,
    }),
  });

  const order: Order = {
    ...created,
    status,
    subtotal_cents: totals.subtotalCents,
    shipping_cents: totals.shippingCents,
    tax_cents: totals.taxCents,
    total_cents: totals.totalCents,
    currency,
    notes: notes?.trim() || null,
    items: orderItems,
    payment,
    shipping_address: shippingAddress,
    billing_address: billingAddress,
  };

  return { order, items: orderItems, payment, demo: false };
}
