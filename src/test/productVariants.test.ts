import { describe, expect, it } from "vitest";
import { createVariantCombinations, getProductWithVariant } from "@/data/productVariants";
import type { Product } from "@/data/products";

describe("product variant combinations", () => {
  it("creates every storage and colour combination", () => {
    expect(createVariantCombinations("64GB, 128GB", "Black, Blue")).toEqual([
      { storage: "64GB", color: "Black" },
      { storage: "64GB", color: "Blue" },
      { storage: "128GB", color: "Black" },
      { storage: "128GB", color: "Blue" },
    ]);
  });

  it("ignores duplicate and blank options", () => {
    expect(createVariantCombinations("64GB, 64gb, , 128GB", "")).toEqual([
      { storage: "64GB", color: null },
      { storage: "128GB", color: null },
    ]);
  });

  it("returns no combinations when no options are provided", () => {
    expect(createVariantCombinations("", "  ")).toEqual([]);
  });

  it("uses the chosen variant price, image, stock, and option specs for display", () => {
    const product: Product = {
      id: "iphone-xr",
      name: "iPhone XR",
      brand: "Apple",
      category: "Phones",
      price: 180000,
      image: "/placeholder.svg",
      rating: 0,
      reviews: 0,
      specs: { Display: "6.1-inch LCD" },
      description: "iPhone XR",
      inStock: true,
    };
    const variant = {
      id: "xr-128-black",
      options: { Storage: "128GB", Color: "Black" },
      price: 200000,
      unitPhotoPath: "/api/product-images/xr-black.webp",
      inStock: false,
    };

    expect(getProductWithVariant(product, variant)).toMatchObject({
      id: "iphone-xr",
      price: 200000,
      unitPhotoPath: "/api/product-images/xr-black.webp",
      inStock: false,
      specs: { Display: "6.1-inch LCD", Storage: "128GB", Color: "Black" },
    });
  });
});
