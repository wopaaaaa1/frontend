"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CircleCheck,
  LoaderCircle,
  MapPin,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Trash,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CONFIG } from "@/lib/config";
import { getCatalogue } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { useAuth } from "@/hooks/useAuth";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useAccount } from "@/hooks/useAccount";
import { useCart } from "@/hooks/useCart";
import { ProductCard } from "@/components/ProductCard";
import { ProfileForm } from "@/components/ProfileForm";
import { AddressForm } from "@/components/AddressForm";
import { OrderCard } from "@/components/OrderCard";
import type { Address, Catalogue } from "@/lib/types";

type TabKey = "catalogue" | "profile" | "orders";

const TABS: Array<{ key: TabKey; label: string; icon: typeof UserRound }> = [
  { key: "catalogue", label: "Catalogue", icon: ShoppingBag },
  { key: "profile", label: "Profile & addresses", icon: UserRound },
  { key: "orders", label: "Orders", icon: Package },
];

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const account = useAccount();

  const [tab, setTab] = useState<TabKey>(() => {
    if (typeof window === "undefined") return "catalogue";
    const requested = new URLSearchParams(window.location.search).get("tab");
    return requested === "profile" || requested === "orders"
      ? requested
      : "catalogue";
  });
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [addingAddress, setAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    let active = true;
    getCatalogue()
      .then((result) => {
        if (active) setCatalogue(result);
      })
      .finally(() => {
        if (active) setCatalogueLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const products = catalogue?.products ?? [];

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const product of products) {
      if (product.category?.slug) {
        seen.set(product.category.slug, product.category.name);
      }
    }
    return Array.from(seen, ([slug, name]) => ({ slug, name }));
  }, [products]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return products.filter((product) => {
      if (category !== "all" && product.category?.slug !== category) {
        return false;
      }
      if (!needle) return true;

      return [
        product.title,
        product.description ?? "",
        product.category?.name ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [products, query, category]);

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

  const customer = account.customer;
  const displayName =
    customer?.first_name ??
    user?.username ??
    "there";

  const defaultShipping =
    account.addresses.find((address) => Boolean(address.is_default_shipping)) ??
    account.addresses[0] ??
    null;
  const defaultBilling =
    account.addresses.find((address) => Boolean(address.is_default_billing)) ??
    defaultShipping;

  const handleDeleteAddress = async (address: Address) => {
    setAddressError(null);
    setDeletingId(address.id);
    try {
      await account.deleteAddress(address.id);
      if (editingAddressId === address.id) setEditingAddressId(null);
    } catch (caught) {
      setAddressError(
        caught instanceof Error
          ? caught.message
          : "We could not remove that address."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14 animate-page-in">
      <header className="flex flex-col gap-6 border-b border-sand-border pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-4xl leading-tight text-espresso sm:text-[2.8rem]">
            Welcome back, {displayName}.
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-espresso-muted">
            Browse the collection, keep your delivery details current, and follow
            every parcel from the kiln to your door.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={CONFIG.ROUTES.CART}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-terracotta px-5 text-sm text-sand transition-colors hover:bg-terracotta-deep"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            View bag
            {count > 0 && (
              <span className="rounded-full bg-sand/20 px-2 py-0.5 text-[0.65rem] font-semibold">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push(CONFIG.ROUTES.HOME);
            }}
            className="inline-flex h-10 items-center rounded-full border border-sand-border px-5 text-sm text-espresso-muted transition-colors hover:border-clay hover:text-espresso"
          >
            Sign out
          </button>
        </div>
      </header>

      <nav
        className="mt-6 flex flex-wrap gap-1.5"
        aria-label="Dashboard sections"
      >
        {TABS.map((entry) => {
          const Icon = entry.icon;
          const active = tab === entry.key;
          return (
            <button
              key={entry.key}
              type="button"
              onClick={() => setTab(entry.key)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-xs transition-colors",
                active
                  ? "border-espresso bg-espresso text-sand"
                  : "border-sand-border text-espresso-muted hover:border-clay hover:text-espresso"
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {entry.label}
              {entry.key === "orders" && account.orders.length > 0 && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[0.6rem] font-semibold",
                    active ? "bg-sand/20 text-sand" : "bg-sand-deep text-espresso"
                  )}
                >
                  {account.orders.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Catalogue */}
      {tab === "catalogue" && (
        <section className="mt-8 animate-fade">
          <div className="flex flex-col gap-4 rounded-2xl border border-sand-border bg-sand-elevated/40 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-espresso-muted"
                aria-hidden="true"
              />
              <label htmlFor="dashboard-search" className="sr-only">
                Search products
              </label>
              <input
                id="dashboard-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, material, SKU…"
                className="h-10 w-full rounded-full border border-sand-border bg-sand/80 pl-10 pr-4 text-sm text-espresso outline-none transition-colors placeholder:text-espresso-muted/60 focus-visible:border-terracotta focus-visible:ring-3 focus-visible:ring-terracotta/15"
              />
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setCategory("all")}
                className={cn(
                  "h-8 shrink-0 rounded-full border px-3.5 text-[0.72rem] transition-colors",
                  category === "all"
                    ? "border-terracotta bg-terracotta text-sand"
                    : "border-sand-border text-espresso-muted hover:border-clay hover:text-espresso"
                )}
              >
                All
              </button>
              {categories.map((entry) => (
                <button
                  key={entry.slug}
                  type="button"
                  onClick={() => setCategory(entry.slug)}
                  className={cn(
                    "h-8 shrink-0 rounded-full border px-3.5 text-[0.72rem] transition-colors",
                    category === entry.slug
                      ? "border-terracotta bg-terracotta text-sand"
                      : "border-sand-border text-espresso-muted hover:border-clay hover:text-espresso"
                  )}
                >
                  {entry.name}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-xs text-espresso-muted" aria-live="polite">
            {catalogueLoading
              ? "Gathering the collection…"
              : `${filtered.length} ${filtered.length === 1 ? "object" : "objects"}`}
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {catalogueLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={`dashboard-skeleton-${index}`}
                    className="overflow-hidden rounded-2xl border border-sand-border bg-sand-elevated/40"
                  >
                    <div className="skeleton aspect-[5/4]" />
                    <div className="space-y-3 p-5">
                      <div className="skeleton h-4 w-2/3 rounded-full" />
                      <div className="skeleton h-3 w-full rounded-full" />
                      <div className="skeleton h-8 w-1/2 rounded-full" />
                    </div>
                  </div>
                ))
              : filtered.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    priorityLabel={
                      product.variants.some(
                        (variant) => Number(variant.stock_quantity) <= 5
                      )
                        ? "Low stock"
                        : undefined
                    }
                  />
                ))}
          </div>

          {!catalogueLoading && filtered.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-sand-border bg-sand-elevated/30 px-6 py-12 text-center">
              <p className="font-heading text-2xl text-espresso">
                No objects match that search.
              </p>
              <p className="mt-2 text-sm text-espresso-muted">
                Try a different material or clear the filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="mt-4 inline-flex h-9 items-center rounded-full border border-sand-border px-4 text-xs text-espresso transition-colors hover:border-clay"
              >
                Clear filters
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-2 border-t border-sand-border pt-6 text-xs text-espresso-muted">
            <span className="inline-flex items-center gap-1.5">
              <CircleCheck className="size-3.5 text-olive" aria-hidden="true" />
              Prices in {products[0]?.variants[0]?.currency ?? "USD"}, shipping
              calculated at checkout
            </span>
          </div>
        </section>
      )}

      {/* Profile */}
      {tab === "profile" && (
        <section className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] animate-fade">
          <div className="rounded-2xl border border-sand-border bg-sand-elevated/40 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl text-espresso">
                  {customer ? "Your details" : "Complete your profile"}
                </h2>
              </div>
              {customer && (
                <span className="rounded-full border border-olive/30 bg-olive/15 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] text-olive">
                  Active
                </span>
              )}
            </div>

            {!customer && (
              <p className="mt-3 rounded-lg border border-terracotta/25 bg-terracotta/10 px-3 py-2 text-xs leading-relaxed text-terracotta-deep">
                Add your name and email to unlock delivery addresses and
                checkout. Everything is saved to your account.
              </p>
            )}

            {profileSaved && (
              <p className="mt-3 flex items-center gap-1.5 rounded-lg border border-olive/30 bg-olive/10 px-3 py-2 text-xs text-olive">
                <CircleCheck className="size-3.5" aria-hidden="true" />
                Profile saved.
              </p>
            )}

            {account.loading && !account.loaded ? (
              <div className="mt-5 space-y-3">
                <div className="skeleton h-10 rounded-lg" />
                <div className="skeleton h-10 rounded-lg" />
                <div className="skeleton h-10 w-1/2 rounded-lg" />
              </div>
            ) : (
              <ProfileForm
                key={customer?.id ?? "new-profile"}
                initial={customer}
                className="mt-5"
                submitLabel={customer ? "Save profile" : "Create profile"}
                onSubmit={async (profile) => {
                  setProfileSaved(false);
                  if (customer) {
                    await account.updateCustomerProfile(profile);
                  } else {
                    await account.createCustomer(profile);
                  }
                  setProfileSaved(true);
                  window.setTimeout(() => setProfileSaved(false), 2400);
                }}
              />
            )}

            {account.error && (
              <p role="alert" className="mt-3 text-xs text-destructive">
                {account.error}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-sand-border bg-sand-elevated/40 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-2xl text-espresso">
                    Delivery & billing
                  </h2>
                </div>
                {customer && !addingAddress && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingAddress(true);
                      setEditingAddressId(null);
                      setAddressError(null);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-terracotta px-3.5 text-xs text-sand transition-colors hover:bg-terracotta-deep"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Add
                  </button>
                )}
              </div>

              {!customer ? (
                <p className="mt-4 text-sm leading-relaxed text-espresso-muted">
                  Create your customer profile first — then you can save home and
                  studio addresses here.
                </p>
              ) : (
                <>
                  {account.addresses.length === 0 && !addingAddress && (
                    <p className="mt-4 rounded-xl border border-dashed border-sand-border px-4 py-6 text-center text-sm text-espresso-muted">
                      No addresses yet. Add one to speed up checkout.
                    </p>
                  )}

                  <ul className="mt-4 space-y-3">
                    {account.addresses.map((address) => {
                      const isEditing = editingAddressId === address.id;
                      return (
                        <li
                          key={address.id}
                          className="rounded-xl border border-sand-border bg-sand/50 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 text-sm text-espresso">
                                <MapPin
                                  className="size-3.5 text-terracotta"
                                  aria-hidden="true"
                                />
                                <span className="truncate">
                                  {address.label || "Address"}
                                </span>
                                {address.id === defaultShipping?.id && (
                                  <span className="rounded-full bg-olive/15 px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.14em] text-olive">
                                    Ships here
                                  </span>
                                )}
                                {address.id === defaultBilling?.id &&
                                  address.id !== defaultShipping?.id && (
                                    <span className="rounded-full bg-clay/25 px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.14em] text-terracotta-deep">
                                      Billing
                                    </span>
                                  )}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-espresso-muted">
                                {address.recipient_name}
                                <br />
                                {address.line1}
                                {address.line2 ? `, ${address.line2}` : ""}
                                <br />
                                {address.city}
                                {address.state_province
                                  ? `, ${address.state_province}`
                                  : ""}{" "}
                                {address.postal_code} · {address.country_code}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingAddressId(isEditing ? null : address.id)
                                }
                                className="inline-flex h-8 items-center rounded-full border border-sand-border px-3 text-[0.7rem] text-espresso-muted transition-colors hover:border-clay hover:text-espresso"
                              >
                                {isEditing ? "Close" : "Edit"}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteAddress(address)}
                                disabled={deletingId === address.id}
                                aria-label={`Delete ${address.label || "address"}`}
                                className="inline-flex size-8 items-center justify-center rounded-full border border-sand-border text-espresso-muted transition-colors hover:border-destructive/40 hover:text-destructive disabled:opacity-50"
                              >
                                {deletingId === address.id ? (
                                  <LoaderCircle
                                    className="size-3.5 animate-spin-slow"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Trash className="size-3.5" aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <div className="mt-4 border-t border-sand-border/70 pt-4 animate-fade">
                              <AddressForm
                                initial={address}
                                compact
                                submitLabel="Update address"
                                onCancel={() => setEditingAddressId(null)}
                                onSubmit={(input) =>
                                  account.updateAddress(address.id, input)
                                }
                                onSaved={() => setEditingAddressId(null)}
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {(addingAddress || account.addresses.length === 0) && (
                    <div className="mt-4 rounded-xl border border-dashed border-sand-border bg-sand/40 p-4">
                      <p className="text-[0.6rem] uppercase tracking-[0.24em] text-espresso-muted">
                        New address
                      </p>
                      <AddressForm
                        className="mt-3"
                        compact
                        submitLabel="Save address"
                        onCancel={
                          account.addresses.length > 0
                            ? () => setAddingAddress(false)
                            : undefined
                        }
                        onSubmit={(input) => account.createAddress(input)}
                        onSaved={() => setAddingAddress(false)}
                      />
                    </div>
                  )}

                  {addressError && (
                    <p role="alert" className="mt-3 text-xs text-destructive">
                      {addressError}
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="rounded-2xl border border-sand-border bg-sand-elevated/40 p-5 sm:p-6">
              <p className="text-[0.6rem] uppercase tracking-[0.28em] text-espresso-muted">
                At a glance
              </p>
              <dl className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-sand/60 px-2 py-3">
                  <dt className="text-[0.55rem] uppercase tracking-[0.16em] text-espresso-muted">
                    Orders
                  </dt>
                  <dd className="mt-1 font-numeric text-xl text-espresso">
                    {account.orders.length}
                  </dd>
                </div>
                <div className="rounded-xl bg-sand/60 px-2 py-3">
                  <dt className="text-[0.55rem] uppercase tracking-[0.16em] text-espresso-muted">
                    Addresses
                  </dt>
                  <dd className="mt-1 font-numeric text-xl text-espresso">
                    {account.addresses.length}
                  </dd>
                </div>
                <div className="rounded-xl bg-sand/60 px-2 py-3">
                  <dt className="text-[0.55rem] uppercase tracking-[0.16em] text-espresso-muted">
                    In bag
                  </dt>
                  <dd className="mt-1 font-numeric text-xl text-espresso">{count}</dd>
                </div>
              </dl>
              <p className="mt-3 text-[0.7rem] leading-relaxed text-espresso-muted">
                Signed in as{" "}
                <span className="text-espresso">{user?.username ?? "member"}</span>
                {customer
                  ? ` · ${customer.first_name} ${customer.last_name}`
                  : " · profile pending"}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Orders */}
      {tab === "orders" && (
        <section className="mt-8 animate-fade">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-3xl text-espresso">
                Every parcel, in one place.
              </h2>
            </div>
            <Link
              href={CONFIG.ROUTES.CART}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-sand-border px-4 text-xs text-espresso transition-colors hover:border-clay"
            >
              <ShoppingBag className="size-3.5" aria-hidden="true" />
              Review your bag
            </Link>
          </div>

          {account.loading && !account.loaded && (
            <div className="mt-6 space-y-3">
              <div className="skeleton h-28 rounded-2xl" />
              <div className="skeleton h-28 rounded-2xl" />
            </div>
          )}

          {account.loaded && account.orders.length === 0 && (
            <div className="mt-6 rounded-2xl border border-dashed border-sand-border bg-sand-elevated/30 px-6 py-14 text-center">
              <Package
                className="mx-auto size-7 text-terracotta"
                aria-hidden="true"
              />
              <p className="mt-3 font-heading text-2xl text-espresso">
                No orders yet.
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-espresso-muted">
                When you place your first order it will appear here with its
                payment status and line items.
              </p>
              <button
                type="button"
                onClick={() => setTab("catalogue")}
                className="mt-5 inline-flex h-9 items-center rounded-full bg-terracotta px-4 text-xs text-sand transition-colors hover:bg-terracotta-deep"
              >
                Browse the collection
              </button>
            </div>
          )}

          {account.orders.length > 0 && (
            <ul className="mt-6 space-y-4">
              {account.orders.map((order) => (
                <li key={`${order.id}-${order.order_number}`}>
                  <OrderCard order={order} />
                </li>
              ))}
            </ul>
          )}

          {account.error && (
            <p role="alert" className="mt-4 text-xs text-destructive">
              {account.error}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-sand-border pt-6 text-xs text-espresso-muted">
            <p>
              Totals shown in{" "}
              {account.orders[0]?.currency ??
                products[0]?.variants[0]?.currency ??
                "USD"}
              , including tax and shipping.
            </p>
            <p className="font-numeric">
              Lifetime value ·{" "}
              {formatMoney(
                account.orders.reduce(
                  (total, order) => total + Number(order.total_cents || 0),
                  0
                ),
                account.orders[0]?.currency ?? "USD"
              )}
            </p>
          </div>
        </section>
      )}

    </div>
  );
}
