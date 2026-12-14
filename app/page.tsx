"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { getCatalogue } from "@/lib/catalog";
import { CONFIG } from "@/lib/config";
import { cn } from "@/lib/utils";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { ProductCard } from "@/components/ProductCard";
import AnimatedContent from "@/components/AnimatedContent";
import type { Catalogue } from "@/lib/types";

const TYPEWRITER_TEXT =
  "A web based online shopping where you can experience the thrill of discovering unique products and support local businesses.";

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [typedText, setTypedText] = useState("");
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    let active = true;
    getCatalogue()
      .then((result) => {
        if (active) setCatalogue(result);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion || compact) {
      const timeoutId = window.setTimeout(() => {
        setTypedText(TYPEWRITER_TEXT);
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }

    let timeoutId: number | undefined;
    let mode: "typing" | "pausing" | "deleting" = "typing";
    let characterCount = 0;

    const tick = () => {
      if (mode === "typing") {
        characterCount += 1;
        setTypedText(TYPEWRITER_TEXT.slice(0, characterCount));

        if (characterCount === TYPEWRITER_TEXT.length) {
          mode = "pausing";
          timeoutId = window.setTimeout(tick, 1400);
          return;
        }

        timeoutId = window.setTimeout(tick, 38);
        return;
      }

      if (mode === "pausing") {
        mode = "deleting";
        timeoutId = window.setTimeout(tick, 22);
        return;
      }

      characterCount -= 1;
      setTypedText(TYPEWRITER_TEXT.slice(0, characterCount));

      if (characterCount === 0) {
        mode = "typing";
        timeoutId = window.setTimeout(tick, 650);
        return;
      }

      timeoutId = window.setTimeout(tick, 22);
    };

    timeoutId = window.setTimeout(tick, 500);
    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [reduceMotion, compact]);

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
      if (category !== "all" && product.category?.slug !== category) return false;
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

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative flex min-h-[calc(100svh-4.25rem)] items-center md:min-h-[calc(100svh-4.75rem)]">
        <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-10 lg:py-16">
          <AnimatedContent
            distance={100}
            direction="vertical"
            duration={0.8}
            ease="power3.out"
            blur={0}
            stagger={0.08}
            threshold={0.1}
            asInitial
          >
            <h1 className="font-heading text-[3.35rem] font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-olive sm:text-[4.5rem] lg:text-[5.7rem]">
              SHOP AND
              <span className="mt-1 block">
                HELP LOCALS
              </span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-relaxed text-espresso-muted sm:text-lg">
              <span aria-live="polite">{typedText}</span>
              {!reduceMotion && (
                <span
                  className="ml-0.5 inline-block h-[1em] w-px animate-pulse bg-olive align-[-0.12em]"
                  aria-hidden="true"
                />
              )}
            </p>
          </AnimatedContent>

          <AnimatedContent
            distance={100}
            direction="vertical"
            duration={0.8}
            ease="power3.out"
            blur={0}
            stagger={0.08}
            threshold={0.1}
            asInitial
            className="animate-scale-in"
          >
            <FeaturedCarousel products={products} loading={loading} />
          </AnimatedContent>
        </div>

      </section>

      {/* Catalogue */}
      <section id="catalogue" className="relative scroll-mt-24">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:py-24">
          <AnimatedContent
            distance={100}
            direction="vertical"
            duration={0.8}
            ease="power3.out"
            blur={0}
            stagger={0.08}
            threshold={0.1}
            className="flex flex-col gap-8 border-b border-sand-border pb-8 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-xl">
              <h2 className="font-heading text-3xl font-extrabold uppercase leading-[1.02] tracking-[-0.035em] text-espresso sm:text-[2.7rem]">
                Made for everyday use.
              </h2>
            </div>

            <label className="relative block w-full sm:w-72">
              <span className="sr-only">Search the collection</span>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-espresso-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search objects"
                className="h-11 w-full rounded-full border border-sand-border bg-sand-elevated/50 pl-11 pr-4 text-sm text-espresso outline-none transition-colors placeholder:text-espresso-muted/70 focus-visible:border-clay"
              />
            </label>
          </AnimatedContent>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory("all")}
              aria-pressed={category === "all"}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-4 text-xs transition-colors",
                category === "all"
                  ? "border-espresso bg-espresso text-sand"
                  : "border-sand-border text-espresso-muted hover:border-clay hover:text-espresso"
              )}
            >
              All objects
            </button>
            {categories.map((entry) => (
              <button
                key={entry.slug}
                type="button"
                onClick={() => setCategory(entry.slug)}
                aria-pressed={category === entry.slug}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-4 text-xs transition-colors",
                  category === entry.slug
                    ? "border-espresso bg-espresso text-sand"
                    : "border-sand-border text-espresso-muted hover:border-clay hover:text-espresso"
                )}
              >
                {entry.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-2xl border border-sand-border">
                  <div className="skeleton aspect-[5/4]" />
                  <div className="space-y-3 p-5">
                    <div className="skeleton h-4 w-2/3 rounded-full" />
                    <div className="skeleton h-3 w-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((product, index) => (
                <AnimatedContent
                  key={product.id}
                  distance={100}
                  direction="vertical"
                  duration={0.8}
                  ease="power3.out"
                  blur={0}
                  stagger={0.08}
                  threshold={0.1}
                  delay={reduceMotion ? 0 : index * 0.08}
                >
                  <ProductCard
                    product={product}
                    index={index}
                    priorityLabel={index === 0 ? "Studio pick" : undefined}
                  />
                </AnimatedContent>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="mt-10 rounded-[1.8rem] border border-sand-border px-6 py-16 text-center">
              <p className="font-heading text-xl text-espresso">Nothing matches that search.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="mt-6 inline-flex h-10 items-center rounded-full bg-terracotta px-5 text-sm text-sand"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-sand-border">
        <AnimatedContent
          distance={100}
          direction="vertical"
          duration={0.8}
          ease="power3.out"
          blur={0}
          stagger={0.08}
          threshold={0.1}
          className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 px-5 py-10 sm:flex-row sm:items-center sm:px-8"
        >
          <p className="font-heading text-2xl text-espresso">
            Already have a bag going?
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={CONFIG.ROUTES.CART}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-terracotta px-5 text-sm text-sand transition-colors hover:bg-terracotta-deep"
            >
              Review your bag
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href={CONFIG.ROUTES.HOME}
              className="inline-flex h-10 items-center rounded-full border border-sand-border px-5 text-sm text-espresso transition-colors hover:border-clay"
            >
              HOME
            </Link>
          </div>
          </AnimatedContent>
      </section>
    </div>
  );
}
