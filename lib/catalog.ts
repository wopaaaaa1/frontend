import { apiClient } from "./api";
import { CONFIG } from "./config";
import { getDemoCatalogue } from "./demo-catalog";
import type {
  Catalogue,
  CatalogueProduct,
  Category,
  Product,
  ProductVariant,
} from "./types";

let cache: Catalogue | null = null;
let pending: Promise<Catalogue> | null = null;

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object" && Array.isArray((value as { data?: unknown }).data)) {
    return (value as { data: T[] }).data;
  }
  return [];
}

function isActive(value: boolean | number | null | undefined): boolean {
  if (value === null || value === undefined) return true;
  return Boolean(value);
}

function buildLiveCatalogue(
  products: Product[],
  categories: Category[],
  variants: ProductVariant[]
): Catalogue {
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));
  const variantsByProduct = new Map<number, ProductVariant[]>();
  const categoryFallbackByProductSlug: Record<string, string> = {
    "handwoven-palm-leaf-fan": "home-and-living",
    "braided-criss-cross-woven-slides": "footwear",
    "tiger-grass-hand-broom": "home-and-living",
    "pili-nuts-with-chili-pepper": "food-and-delicacies",
    "handwoven-frond-tote-bag": "bags-and-accessories",
  };

  for (const variant of variants) {
    if (!isActive(variant.is_active)) continue;
    const list = variantsByProduct.get(variant.product_id) ?? [];
    list.push(variant);
    variantsByProduct.set(variant.product_id, list);
  }

  const catalogueProducts: CatalogueProduct[] = products
    .filter((product) => isActive(product.is_active))
    .map((product) => {
      const productVariants = (variantsByProduct.get(product.id) ?? []).sort(
        (a, b) => a.price_cents - b.price_cents
      );
      const fallbackCategorySlug = categoryFallbackByProductSlug[product.slug];
      return {
        ...product,
        variants: productVariants,
        category: product.category_id
          ? (categoryById.get(product.category_id) ?? null)
          : (fallbackCategorySlug ? categoryBySlug.get(fallbackCategorySlug) ?? null : null),
      };
    })
    .filter((product) => product.variants.length > 0);

  return {
    products: catalogueProducts,
    categories,
    source: "live",
  };
}

async function fetchCatalogue(): Promise<Catalogue> {
  try {
    const [productsResponse, categoriesResponse, variantsResponse] =
      await Promise.all([
        apiClient<Product[]>(CONFIG.ENDPOINTS.PRODUCTS),
        apiClient<Category[]>(CONFIG.ENDPOINTS.CATEGORIES),
        apiClient<ProductVariant[]>(CONFIG.ENDPOINTS.VARIANTS),
      ]);

    const products = asArray<Product>(productsResponse);
    const categories = asArray<Category>(categoriesResponse);
    const variants = asArray<ProductVariant>(variantsResponse);

    if (!products.length) {
      return getDemoCatalogue();
    }

    return buildLiveCatalogue(products, categories, variants);
  } catch {
    // The storefront should still be explorable when the API is unreachable.
    return getDemoCatalogue();
  }
}

export async function getCatalogue(force = false): Promise<Catalogue> {
  if (!force && cache) return cache;
  if (!force && pending) return pending;

  pending = fetchCatalogue()
    .then((catalogue) => {
      cache = catalogue;
      return catalogue;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}

export function peekCatalogue(): Catalogue | null {
  return cache;
}

export function resetCatalogue(): void {
  cache = null;
  pending = null;
}

export function findVariant(
  catalogue: Catalogue,
  variantId: number
): { product: CatalogueProduct; variant: ProductVariant } | null {
  for (const product of catalogue.products) {
    const variant = product.variants.find((entry) => entry.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

export function variantCurrency(
  product: CatalogueProduct,
  fallback = "USD"
): string {
  return product.variants[0]?.currency || fallback;
}
