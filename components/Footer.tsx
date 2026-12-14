import Link from "next/link";
import { CONFIG } from "@/lib/config";
import { CurrentYear } from "@/components/CurrentYear";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All objects", href: "/#catalogue" },
      { label: "Living", href: "/#catalogue" },
      { label: "Textiles", href: "/#catalogue" },
      { label: "Lighting", href: "/#catalogue" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Your dashboard", href: CONFIG.ROUTES.DASHBOARD },
      { label: "Your bag", href: CONFIG.ROUTES.CART },
      { label: "Sign in", href: CONFIG.ROUTES.LOGIN },
      { label: "Create account", href: CONFIG.ROUTES.REGISTER },
    ],
  },
  {
    title: "Studio",
    links: [
      { label: "Our story", href: "/#story" },
      { label: "Materials", href: "/#story" },
      { label: "Care guide", href: "/#story" },
      { label: "Shipping", href: "/#catalogue" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-sand-border bg-sand-elevated/60">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Link
              href={CONFIG.ROUTES.HOME}
              aria-label={`${CONFIG.BRAND.NAME} home`}
            >
              <img
                src="/wopaa-logo.webp"
                alt=""
                className="h-20 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-espresso-muted">
              A small-batch homeware studio. Warm materials, quiet forms, and
              objects made to be used until they wear beautifully.
            </p>
            <dl className="mt-6 space-y-1.5 text-xs uppercase tracking-[0.2em] text-espresso-muted">
              <div className="flex gap-2">
                <dt className="sr-only">Email</dt>
                <dd>{CONFIG.BRAND.EMAIL}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="sr-only">Location</dt>
                <dd>{CONFIG.BRAND.LOCATION}</dd>
              </div>
            </dl>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-[0.65rem] uppercase tracking-[0.3em] text-espresso">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-espresso-muted transition-colors duration-300 hover:text-terracotta"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-sand-border pt-6 text-xs text-espresso-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear fallback={2026} /> {CONFIG.BRAND.NAME}. Made slowly, in
            small runs.
          </p>
          <p className="uppercase tracking-[0.24em]">
            Free shipping over $150 · 30-day returns
          </p>
        </div>
      </div>
    </footer>
  );
}
