import type {
  AttributeMap,
  Catalogue,
  CatalogueProduct,
  Category,
  ProductVariant,
} from "./types";

const CATEGORIES: Category[] = [
  { id: 1, name: "Home & Living", slug: "home-and-living" },
  { id: 2, name: "Footwear", slug: "footwear" },
  { id: 3, name: "Bags & Accessories", slug: "bags-and-accessories" },
  { id: 4, name: "Food & Delicacies", slug: "food-and-delicacies" },
];

function variant(
  id: number,
  productId: number,
  sku: string,
  attributes: AttributeMap,
  priceCents: number,
  stock: number
): ProductVariant {
  return {
    id,
    product_id: productId,
    sku,
    attributes,
    price_cents: priceCents,
    currency: "PHP",
    stock_quantity: stock,
    is_active: true,
    is_demo: true,
  };
}

function product(
  id: number,
  categoryId: number,
  title: string,
  slug: string,
  description: string,
  variants: ProductVariant[]
): CatalogueProduct {
  return {
    id,
    category_id: categoryId,
    title,
    slug,
    description,
    is_active: true,
    is_demo: true,
    category: CATEGORIES.find((entry) => entry.id === categoryId) ?? null,
    variants,
  };
}

const PRODUCTS: CatalogueProduct[] = [
  product(
    1,
    1,
    "Handwoven Palm Leaf Fan",
    "handwoven-palm-leaf-fan",
    "Traditional handwoven natural palm leaf fan with braided trim, ideal for warm days or rustic home decor.",
    [
      variant(1, 1, "WOP-FAN-NAT-01", { color: "Natural Sand", material: "Palm Leaf" }, 80, 50),
      variant(2, 1, "WOP-FAN-TER-01", { color: "Terracotta Trim", material: "Palm Leaf" }, 80, 50),
    ]
  ),
  product(
    2,
    2,
    "Braided Criss-Cross Woven Slides",
    "braided-criss-cross-woven-slides",
    "Flat slip-on sandals crafted with braided natural straw/raffia criss-cross straps and woven footbed.",
    [
      variant(3, 2, "WOP-SLD-NAT-37", { color: "Natural", size: "37" }, 24900, 150),
      variant(4, 2, "WOP-SLD-NAT-38", { color: "Natural", size: "38" }, 24900, 150),
      variant(5, 2, "WOP-SLD-NAT-39", { color: "Natural", size: "39" }, 24900, 150),
    ]
  ),
  product(
    3,
    1,
    "Tiger Grass Hand Broom",
    "tiger-grass-hand-broom",
    "Soft-bristle sweeping broom bound with colorful cord and fitted with a polka-dot wrapped handle.",
    [
      variant(6, 3, "WOP-BRM-PNK-STD", { handle_style: "Pink Polka Dot", size: "Standard" }, 100, 35),
    ]
  ),
  product(
    4,
    4,
    "Pili Nuts with Chili Pepper",
    "pili-nuts-with-chili-pepper",
    "Bicol roasted pili nuts seasoned with savory chili pepper, packed in sealed jars.",
    [
      variant(7, 4, "WOP-PIL-CHL-125G", { flavor: "Chili Pepper", net_weight: "125g" }, 18500, 80),
      variant(8, 4, "WOP-PIL-CHL-250G", { flavor: "Chili Pepper", net_weight: "250g" }, 34000, 90),
      variant(9, 4, "WOP-PIL-CHL-300G", { flavor: "Chili Pepper", net_weight: "300g" }, 39500, 100),
    ]
  ),
  product(
    5,
    3,
    "Handwoven Frond Tote Bag",
    "handwoven-frond-tote-bag",
    "Structured woven straw/palm tote bag featuring a botanical frond pattern and twisted twin handles.",
    [
      variant(10, 5, "WOP-TOT-FRD-STD", { pattern: "Botanical Frond", color: "Rust & Lilac" }, 800, 14),
    ]
  ),
];

export function getDemoCatalogue(): Catalogue {
  return {
    products: PRODUCTS.map((entry) => ({
      ...entry,
      variants: entry.variants.map((item) => ({ ...item })),
    })),
    categories: CATEGORIES.map((entry) => ({ ...entry })),
    source: "demo",
  };
}
