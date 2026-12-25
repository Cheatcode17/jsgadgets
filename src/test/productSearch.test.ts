import { describe, expect, it } from "vitest";
import { matchesProductSearch, normalizeSearchText, type Product } from "@/data/products";

const phone: Product = {
  id: "iphone-15-pro-max",
  name: "iPhone 15 Pro Max",
  brand: "Apple",
  category: "Phones",
  price: 1000000,
  image: "/placeholder.svg",
  rating: 0,
  reviews: 0,
  specs: { Storage: "512GB", Color: "Natural Titanium" },
  description: "A premium UK-used iPhone",
  inStock: true,
  variants: [{
    id: "iphone-15-512",
    options: { Storage: "512GB", Color: "Natural Titanium" },
    price: 1000000,
    inStock: true,
  }],
};

describe("product search", () => {
  it("normalizes mixed casing and punctuation", () => {
    expect(normalizeSearchText("  iPhone   15-PRO  Max ")).toBe("iphone 15 pro max");
  });

  it("matches names, brands, categories, specs, and variants", () => {
    expect(matchesProductSearch(phone, "iphone")).toBe(true);
    expect(matchesProductSearch(phone, "apple phone")).toBe(true);
    expect(matchesProductSearch(phone, "512gb titanium")).toBe(true);
    expect(matchesProductSearch(phone, "laptop")).toBe(false);
  });
});
