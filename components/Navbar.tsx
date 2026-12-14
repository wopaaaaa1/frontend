"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { motion } from "framer-motion";
import { CONFIG } from "@/lib/config";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { cn } from "@/lib/utils";

const PRIMARY_LINKS = [
  { href: CONFIG.ROUTES.DASHBOARD, label: "Shop" },
  { href: CONFIG.ROUTES.HOME, label: "HOME" },
];

const MOBILE_LINKS = [
  ...PRIMARY_LINKS,
  { href: CONFIG.ROUTES.CART, label: "Cart" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === CONFIG.ROUTES.HOME) return pathname === "/";
  if (href === CONFIG.ROUTES.DASHBOARD) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BagBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;

  return (
    <span
      key={count}
      className={cn(
        "absolute inline-flex min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[0.55rem] font-semibold leading-4 text-sand animate-badge-pop",
        className
      )}
    >
      {count}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, signOut } = useAuth();
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    router.push(CONFIG.ROUTES.HOME);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-500",
        scrolled
          ? "border-sand-border bg-sand/88 shadow-[0_18px_36px_-30px_rgba(44,30,22,0.55)] backdrop-blur-xl"
          : "border-transparent bg-sand/70 backdrop-blur-md"
      )}
    >
      <div className="mx-auto grid h-[4.25rem] w-full max-w-[1440px] grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 md:h-[4.75rem] md:grid-cols-[1fr_auto_1fr] lg:px-10">
        <Link
          href={CONFIG.ROUTES.HOME}
          className="group flex shrink-0 items-baseline gap-2 justify-self-start -translate-y-2"
          aria-label={`${CONFIG.BRAND.NAME} home`}
        >
          <span className="font-heading text-[1.75rem] font-bold lowercase leading-none tracking-[-0.05em] text-espresso transition-colors duration-300 group-hover:text-terracotta">
            woopa
          </span>
          <img
            src="/wopaa-logo.webp"
            alt={`${CONFIG.BRAND.NAME} logo`}
            className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Primary"
          onMouseLeave={() => setHoveredHref(null)}
        >
          {PRIMARY_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            const highlighted =
              hoveredHref === link.href ||
              (hoveredHref === null && active);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHoveredHref(link.href)}
                onFocus={() => setHoveredHref(link.href)}
                className={cn(
                  "relative inline-flex h-9 items-center rounded-full px-4 text-[0.8rem] transition-colors duration-300",
                  highlighted ? "text-sand" : "text-espresso-muted hover:text-espresso"
                )}
              >
                {highlighted && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-espresso"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center justify-end gap-4 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                href={CONFIG.ROUTES.DASHBOARD}
                className="max-w-32 truncate text-[0.62rem] uppercase tracking-[0.26em] text-espresso-muted transition-colors hover:text-espresso"
              >
                {user?.username ?? "Member"}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-[0.62rem] uppercase tracking-[0.26em] text-espresso-muted transition-colors hover:text-espresso"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href={CONFIG.ROUTES.REGISTER}
                className="text-[0.62rem] uppercase tracking-[0.26em] text-espresso-muted transition-colors hover:text-espresso"
              >
                Create account
              </Link>
              <Link
                href={CONFIG.ROUTES.LOGIN}
                className="inline-flex h-9 items-center rounded-full bg-espresso px-5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-sand transition-colors duration-300 hover:bg-terracotta"
              >
                Sign in
              </Link>
            </>
          )}

          <Link
            href={CONFIG.ROUTES.CART}
            className="relative inline-flex size-9 items-center justify-center rounded-full border border-sand-border text-espresso transition-colors duration-300 hover:border-clay hover:bg-sand-elevated/70"
            aria-label={`Bag${count > 0 ? `, ${count} items` : ""}`}
          >
            <ShoppingBag className="size-[1.05rem]" aria-hidden="true" />
            <BagBadge count={count} className="-right-1 -top-1" />
          </Link>
        </div>

        <div className="flex items-center justify-self-end gap-1.5 md:hidden">
          <Link
            href={CONFIG.ROUTES.CART}
            className="relative inline-flex size-10 items-center justify-center rounded-full text-espresso transition-colors hover:bg-sand-elevated"
            aria-label={`Bag${count > 0 ? `, ${count} items` : ""}`}
          >
            <ShoppingBag className="size-[1.15rem]" aria-hidden="true" />
            <BagBadge count={count} className="right-1 top-1" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex size-10 items-center justify-center rounded-full text-espresso transition-colors hover:bg-sand-elevated"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-sand-border bg-sand px-5 pb-6 pt-3 md:hidden animate-fade"
        >
          <nav className="flex flex-col" aria-label="Mobile">
            {MOBILE_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center justify-between border-b border-sand-border/70 py-3 text-base",
                  isActive(pathname, link.href)
                    ? "text-espresso"
                    : "text-espresso-muted"
                )}
              >
                <span>{link.label}</span>
                {link.href === CONFIG.ROUTES.CART && count > 0 && (
                  <span className="rounded-full bg-terracotta px-2 py-0.5 text-[0.65rem] font-semibold text-sand">
                    {count}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-11 items-center justify-center rounded-full border border-sand-border text-sm font-medium text-espresso"
              >
                Sign out of {user?.username ?? "your account"}
              </button>
            ) : (
              <>
                <Link
                  href={CONFIG.ROUTES.LOGIN}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-espresso text-sm font-medium text-sand"
                >
                  Sign in
                </Link>
                <Link
                  href={CONFIG.ROUTES.REGISTER}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-sand-border text-sm font-medium text-espresso"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
