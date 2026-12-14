import { apiClient } from "./api";
import { getCatalogue } from "./catalog";
import { CONFIG } from "./config";
import { describeAttributes, parseAttributes } from "./format";
import {
  readLocalCart,
  writeLocalCart,
  type LocalCartLine,
} from "./local-store";
import { getSessionUser } from "./auth";
import type {
  Cart,
  CartItem,
  Catalogue,
  Customer,
  HydratedCartItem,
} from "./types";

export type CartStatus = "idle" | "loading" | "ready" | "error";

export interface CartSnapshot {
  status: CartStatus;
  error: string | null;
  items: HydratedCartItem[];
  count: number;
  subtotalCents: number;
  source: "live" | "demo";
  cartId: number | null;
}

const SERVER_SNAPSHOT: CartSnapshot = {
  status: "idle",
  error: null,
  items: [],
  count: 0,
  subtotalCents: 0,
  source: "live",
  cartId: null,
};

let snapshot: CartSnapshot = SERVER_SNAPSHOT;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: CartSnapshot): void {
  snapshot = next;
  for (const listener of listeners) listener();
}

function summarize(
  items: HydratedCartItem[],
  base: Pick<CartSnapshot, "status" | "error" | "source" | "cartId">
): CartSnapshot {
  return {
    ...base,
    items,
    count: items.reduce((total, item) => total + item.quantity, 0),
    subtotalCents: items.reduce(
      (total, item) => total + item.variant.price_cents * item.quantity,
      0
    ),
  };
}

export function subscribeCart(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCartSnapshot(): CartSnapshot {
  return snapshot;
}

export function getServerCartSnapshot(): CartSnapshot {
  return SERVER_SNAPSHOT;
}

export function resetCart(): void {
  emit({ ...SERVER_SNAPSHOT });
}

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (
    value &&
    typeof value === "object" &&
    Array.isArray((value as { data?: unknown }).data)
  ) {
    return (value as { data: T[] }).data;
  }
  return [];
}

function hydrate(
  catalogue: Catalogue,
  variantId: number,
  quantity: number,
  cartId: number,
  itemId: number,
  isDemo: boolean
): HydratedCartItem | null {
  for (const product of catalogue.products) {
    const variant = product.variants.find((entry) => entry.id === variantId);
    if (!variant) continue;

    const attributes = parseAttributes(variant.attributes);
    return {
      id: itemId,
      cart_id: cartId,
      variant_id: variant.id,
      quantity,
      is_demo: isDemo,
      product,
      variant,
      attributes,
      line_total_cents: variant.price_cents * quantity,
    };
  }
  return null;
}

function hydrateDemo(
  userId: number,
  catalogue: Catalogue,
  lines: LocalCartLine[]
): HydratedCartItem[] {
  return lines
    .map((line) =>
      hydrate(
        catalogue,
        line.variant_id,
        line.quantity,
        0,
        -line.variant_id,
        true
      )
    )
    .filter((item): item is HydratedCartItem => item !== null);
}

async function runLoad(): Promise<void> {
  const user = getSessionUser();
  if (!user) {
    emit({ ...SERVER_SNAPSHOT });
    return;
  }

  if (snapshot.status !== "ready" || snapshot.items.length === 0) {
    emit({ ...snapshot, status: "loading", error: null });
  }

  try {
    const catalogue = await getCatalogue();

    if (catalogue.source === "demo") {
      const items = hydrateDemo(
        user.id,
        catalogue,
        readLocalCart(user.id)
      );
      emit(
        summarize(items, {
          status: "ready",
          error: null,
          source: "demo",
          cartId: null,
        })
      );
      return;
    }

    const customer = await apiClient<Customer | null>(
      `${CONFIG.ENDPOINTS.CUSTOMERS}/user/${user.id}`,
      { requiresAuth: true }
    );

    if (!customer?.id) {
      emit(
        summarize([], {
          status: "ready",
          error: null,
          source: "live",
          cartId: null,
        })
      );
      return;
    }

    let cart = await apiClient<Cart | null>(
      `${CONFIG.ENDPOINTS.CARTS}/customer/${customer.id}`,
      { requiresAuth: true }
    );

    if (!cart?.id) {
      cart = await apiClient<Cart>(CONFIG.ENDPOINTS.CARTS, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({ customer_id: customer.id }),
      });
    }

    if (!cart?.id) {
      throw new Error("We could not prepare your bag. Please try again.");
    }

    const rawItems = asArray<CartItem>(
      await apiClient<CartItem[]>(CONFIG.ENDPOINTS.CART_ITEMS, {
        requiresAuth: true,
      })
    ).filter((item) => item.cart_id === cart.id);

    const items = rawItems
      .map((item) =>
        hydrate(
          catalogue,
          item.variant_id,
          item.quantity,
          cart.id,
          item.id,
          false
        )
      )
      .filter((item): item is HydratedCartItem => item !== null);

    emit(
      summarize(items, {
        status: "ready",
        error: null,
        source: "live",
        cartId: cart.id,
      })
    );
  } catch (error) {
    emit({
      ...snapshot,
      status: "error",
      error:
        error instanceof Error
          ? error.message
          : "We could not load your bag. Please try again.",
    });
  }
}

export async function loadCart(force = false): Promise<void> {
  if (loadPromise) {
    try {
      await loadPromise;
    } catch {
      // A failed previous load should not block this attempt.
    }
  }

  if (!force && snapshot.status === "ready" && snapshot.items.length > 0) {
    return;
  }

  const next = runLoad();
  loadPromise = next;
  try {
    await next;
  } finally {
    if (loadPromise === next) loadPromise = null;
  }
}

async function ensureLiveContext(): Promise<{
  customer: Customer;
  cart: Cart;
  catalogue: Catalogue;
}> {
  const user = getSessionUser();
  if (!user) {
    throw new Error("Please sign in to add items to your bag.");
  }

  const catalogue = await getCatalogue();
  const customer = await apiClient<Customer | null>(
    `${CONFIG.ENDPOINTS.CUSTOMERS}/user/${user.id}`,
    { requiresAuth: true }
  );

  if (!customer?.id) {
    throw new Error(
      "Add your customer profile before adding items to your bag."
    );
  }

  let cart = await apiClient<Cart | null>(
    `${CONFIG.ENDPOINTS.CARTS}/customer/${customer.id}`,
    { requiresAuth: true }
  );

  if (!cart?.id) {
    cart = await apiClient<Cart>(CONFIG.ENDPOINTS.CARTS, {
      method: "POST",
      requiresAuth: true,
      body: JSON.stringify({ customer_id: customer.id }),
    });
  }

  if (!cart?.id) {
    throw new Error("We could not prepare your bag. Please try again.");
  }

  return { customer, cart, catalogue };
}

export async function addToCart(
  variantId: number,
  quantity = 1
): Promise<void> {
  const user = getSessionUser();
  if (!user) {
    throw new Error("Please sign in to add items to your bag.");
  }

  const catalogue = await getCatalogue();

  if (catalogue.source === "demo") {
    const lines = readLocalCart(user.id);
    const existing = lines.find((line) => line.variant_id === variantId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      lines.push({ variant_id: variantId, quantity });
    }
    writeLocalCart(user.id, lines);
    await loadCart(true);
    return;
  }

  const { cart } = await ensureLiveContext();

  await apiClient(CONFIG.ENDPOINTS.CART_ITEMS, {
    method: "POST",
    requiresAuth: true,
    body: JSON.stringify({
      cart_id: cart.id,
      variant_id: variantId,
      quantity,
    }),
  });

  await loadCart(true);
}

export async function updateCartItem(
  itemId: number,
  quantity: number
): Promise<void> {
  const user = getSessionUser();
  if (!user) return;

  if (itemId < 0) {
    const variantId = Math.abs(itemId);
    const lines = readLocalCart(user.id)
      .map((line) =>
        line.variant_id === variantId
          ? { ...line, quantity: Math.max(0, quantity) }
          : line
      )
      .filter((line) => line.quantity > 0);
    writeLocalCart(user.id, lines);
    await loadCart(true);
    return;
  }

  await apiClient(`${CONFIG.ENDPOINTS.CART_ITEMS}/${itemId}`, {
    method: "PUT",
    requiresAuth: true,
    body: JSON.stringify({ quantity }),
  });

  await loadCart(true);
}

export async function removeCartItem(itemId: number): Promise<void> {
  const user = getSessionUser();
  if (!user) return;

  if (itemId < 0) {
    const variantId = Math.abs(itemId);
    writeLocalCart(
      user.id,
      readLocalCart(user.id).filter((line) => line.variant_id !== variantId)
    );
    await loadCart(true);
    return;
  }

  await apiClient(`${CONFIG.ENDPOINTS.CART_ITEMS}/${itemId}`, {
    method: "DELETE",
    requiresAuth: true,
  });

  await loadCart(true);
}

export async function clearCart(): Promise<void> {
  const user = getSessionUser();
  if (!user) return;

  if (snapshot.source === "demo" || snapshot.items.every((item) => item.id < 0)) {
    writeLocalCart(user.id, []);
    await loadCart(true);
    return;
  }

  const liveItems = snapshot.items.filter((item) => item.id > 0);
  await Promise.all(
    liveItems.map((item) =>
      apiClient(`${CONFIG.ENDPOINTS.CART_ITEMS}/${item.id}`, {
        method: "DELETE",
        requiresAuth: true,
      })
    )
  );

  await loadCart(true);
}

export function describeCartItem(item: HydratedCartItem): string {
  return describeAttributes(item.attributes);
}
