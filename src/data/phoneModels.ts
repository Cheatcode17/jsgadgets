import models from "./phone-models.json";

export interface PhoneModel {
  model_key: string;
  display_name: string;
  image_path: string;
  sort_order: number;
}

export const phoneModels = models as PhoneModel[];

export function normalizePhoneModelName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b\d+(?:\.\d+)?\s*(?:gb|tb)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getPhoneModelKeyForName(name: string): string | null {
  const normalizedName = normalizePhoneModelName(name);
  return phoneModels.find((model) => normalizePhoneModelName(model.display_name) === normalizedName)?.model_key ?? null;
}

export function isIPhoneProduct(product: { name: string; category: string }): boolean {
  return product.category.trim().toLowerCase() === "phones" && /^iphone(?:\s|$)/i.test(product.name.trim());
}

export function getPhoneModelImagePath(modelKey?: string | null): string | null {
  const model = phoneModels.find((entry) => entry.model_key === modelKey);
  if (!model) return null;
  if (model.image_path.startsWith("/")) return model.image_path;
  return `/phone-images/${model.image_path}`;
}
