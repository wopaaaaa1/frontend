"use client";

import { useEffect, useState } from "react";
import CircularCarousel from "@/components/CircularCarousel";
import type { CatalogueProduct } from "@/lib/types";

const PRODUCT_IMAGES = [
  "handwoven-palm-leaf-fan",
  "braided-criss-cross-woven-slides",
  "handwoven-frond-tote-bag",
  "pili-nuts-with-chili-pepper",
  "tiger-grass-hand-broom",
] as const;

const ADDED_IMAGES = [
  {
    src: "/products/textile-rolls.webp",
    alt: "Colorful rolled textiles",
    title: "Rolled textiles",
    subtitle: "Textiles",
  },
  {
    src: "/products/woven-baskets.webp",
    alt: "Woven baskets in different sizes",
    title: "Woven baskets",
    subtitle: "Handcraft",
  },
  {
    src: "/products/woven-suncatchers.webp",
    alt: "Woven hats and baskets on display",
    title: "Woven wares",
    subtitle: "Studio collection",
  },
] as const;

interface FeaturedCarouselProps {
  products: CatalogueProduct[];
  loading?: boolean;
}

export function FeaturedCarousel({
  products,
  loading = false,
}: FeaturedCarouselProps) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  if (loading) {
    return (
      <div
        className="relative h-[420px] w-full sm:h-[620px]"
        role="region"
        aria-label="Loading featured items"
      >
        <div className="skeleton absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-[12px]" />
      </div>
    );
  }

  const productItems = PRODUCT_IMAGES.map((slug) => {
    const product = products.find((entry) => entry.slug === slug);
    return {
      src: `/products/${slug}.webp`,
      alt: product?.title ?? slug.replaceAll("-", " "),
      title: product?.title ?? slug.replaceAll("-", " "),
      subtitle: product?.category?.name ?? "Studio",
    };
  });
  const items = [...productItems, ...ADDED_IMAGES];

  return (
    <div
      className="relative h-[420px] w-full sm:h-[620px]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured items"
    >
      <CircularCarousel
        items={items}
        preset="cylinder"
        intro={compact ? "none" : "rise"}
        cardWidth={compact ? 220 : 320}
        aspectRatio={1}
        speed={compact ? 0 : 14}
        captions={false}
        gap={18}
        tilt={0}
        curve={compact ? 0 : 1}
        perspective={1800}
        autoplay={compact ? "off" : "drift"}
        interval={3}
        direction="left"
        momentum={0.6}
        snap
        pauseOnHover
        focusOnClick
        draggable
        parallax={compact ? 0 : 0.3}
        stretch={compact ? 0 : 0.5}
        fadeColor="#000000"
        depthFade={0.55}
        innerShade={0.6}
        cornerRadius={12}
      />
    </div>
  );
}
