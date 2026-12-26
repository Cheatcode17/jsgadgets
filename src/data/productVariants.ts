import type { Product, ProductVariant } from "@/data/products";

export interface ProductVariantCombination {
  storage: string | null;
  color: string | null;
}

function parseOptions(value: string): string[] {
  const seen = new Set<string>();
  return value
    .split(",")
    .map((option) => option.trim())
    .filter((option) => {
      const normalized = option.toLocaleLowerCase();
      if (!normalized || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
}

export function createVariantCombinations(storageInput: string, colorInput: string): ProductVariantCombination[] {
  const storageOptions = parseOptions(storageInput);
  const colorOptions = parseOptions(colorInput);
  if (!storageOptions.length && !colorOptions.length) return [];

  const storages: Array<string | null> = storageOptions.length ? storageOptions : [null];
  const colors: Array<string | null> = colorOptions.length ? colorOptions : [null];

  return storages.flatMap((storage) => colors.map((color) => ({ storage, color })));
}

export function getProductWithVariant(product: Product, variant: ProductVariant): Product {
  return {
    ...product,
    price: variant.price,
    originalPrice: variant.originalPrice,
    image: variant.image || variant.images?.[0] || product.image,
    images: [...new Set([...(variant.images || []), ...((product.images || []))])].filter(Boolean),
    unitPhotoPath: variant.unitPhotoPath || product.unitPhotoPath,
    inStock: variant.inStock,
    specs: { ...product.specs, ...variant.options },
  };
}

export function getVariantOptionsLabel(variant: ProductVariant): string {
  return Object.entries(variant.options)
    .map(([key, value]) => `${key === "Color" ? "Colour" : key}: ${value}`)
    .join(" · ");
}
