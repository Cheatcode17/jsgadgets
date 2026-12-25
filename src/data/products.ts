export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  modelKey?: string | null;
  unitPhotoPath?: string | null;
  rating: number;
  reviews: number;
  specs: Record<string, string>;
  description: string;
  inStock: boolean;
  badge?: string;
  isDraft?: boolean;
  variantGroupId?: string;
  variantBaseName?: string;
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  options: Record<string, string>;
  price: number;
  originalPrice?: number;
  image?: string;
  images?: string[];
  unitPhotoPath?: string | null;
  inStock: boolean;
}

export interface Category {
  name: string;
  icon: string;
  count: number;
}

export const PRODUCT_STORAGE_KEY = "jg-products";

export const defaultProducts: Product[] = [];

export const categories: Category[] = [
  { name: "Phones", icon: "Phones", count: 2 },
  { name: "Laptops", icon: "Laptops", count: 2 },
  { name: "Smartwatches", icon: "Watches", count: 1 },
  { name: "Accessories", icon: "Accessories", count: 2 },
  { name: "Gaming", icon: "Gaming", count: 1 },
  { name: "Audio", icon: "Audio", count: 2 },
  { name: "Solar", icon: "Solar", count: 3 },
];

export function getCatalogCategories(catalog: Product[]): Category[] {
  const defaultCategories = new Map(categories.map((category) => [category.name, category]));
  const categoryNames = new Set(catalog.map((product) => product.category.trim()).filter(Boolean));

  return [...categoryNames].map((name) => ({
    name,
    icon: defaultCategories.get(name)?.icon || name,
    count: catalog.filter((product) => product.category === name).length,
  }));
}

function loadProductsFromStorage(): Product[] {
  if (typeof window === "undefined") return defaultProducts;

  try {
    const stored = window.localStorage.getItem(PRODUCT_STORAGE_KEY);
    if (!stored) return defaultProducts;

    const parsed = JSON.parse(stored) as Product[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultProducts;
  } catch {
    return defaultProducts;
  }
}

export const products: Product[] = loadProductsFromStorage();

export const saveProducts = (nextProducts: Product[]) => {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
  }

  products.splice(0, products.length, ...nextProducts);
};

export const testimonials = [
  { name: "Alex Chen", text: "Johnson Gadgets has the best selection and fastest shipping. My iPhone arrived in perfect condition.", rating: 5, avatar: "AC" },
  { name: "Sarah Williams", text: "Great customer service. They helped me pick the right laptop without trying to upsell me.", rating: 5, avatar: "SW" },
  { name: "Michael Brown", text: "Fair prices, genuine products, and checkout was painless. I keep coming back.", rating: 4, avatar: "MB" },
];

export function normalizeSearchText(value: unknown): string {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function matchesProductSearch(product: Product, query: string): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;

  const variantText = (product.variants || []).flatMap((variant) => [
    ...Object.values(variant.options || {}),
    variant.price,
    variant.originalPrice,
  ]);

  const searchableText = normalizeSearchText([
    product.name,
    product.brand,
    product.category,
    product.description,
    product.variantBaseName,
    ...Object.keys(product.specs || {}).flatMap((key) => [key, product.specs[key]]),
    ...variantText,
  ].filter((value) => value !== null && value !== undefined).join(" "));

  const queryTerms = normalizedQuery.split(" ").filter(Boolean);
  return queryTerms.every((term) => searchableText.includes(term));
}
