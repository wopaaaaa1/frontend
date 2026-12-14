"use client";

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
    src: "/products/textile-rolls.png",
    alt: "Colorful rolled textiles",
    title: "Rolled textiles",
    subtitle: "Textiles",
  },
  {
    src: "/products/woven-baskets.png",
    alt: "Woven baskets in different sizes",
    title: "Woven baskets",
    subtitle: "Handcraft",
  },
  {
    src: "/products/woven-suncatchers.png",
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
  if (loading) {
    return (
      <div
        className="relative h-[620px] w-full"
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
      src: `/products/${slug}.png`,
      alt: product?.title ?? slug.replaceAll("-", " "),
      title: product?.title ?? slug.replaceAll("-", " "),
      subtitle: product?.category?.name ?? "Studio",
    };
  });
  const items = [...productItems, ...ADDED_IMAGES];

  return (
    <div
      className="relative h-[620px] w-full"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured items"
    >
      <CircularCarousel
        items={items}
        preset="cylinder"
        intro="rise"
        cardWidth={320}
        aspectRatio={1}
        speed={14}
        captions={false}
        gap={18}
        tilt={0}
        curve={1}
        perspective={1800}
        autoplay="drift"
        interval={3}
        direction="left"
        momentum={0.6}
        snap
        pauseOnHover
        focusOnClick
        draggable
        parallax={0.3}
        stretch={0.5}
        fadeColor="#000000"
        depthFade={0.55}
        innerShade={0.6}
        cornerRadius={12}
      />
    </div>
  );
}
