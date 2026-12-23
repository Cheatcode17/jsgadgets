import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CartProvider, useCart } from "@/contexts/CartContext";
import type { Product } from "@/data/products";

const product: Product = {
  id: "iphone-xr",
  name: "iPhone XR",
  brand: "Apple",
  category: "Phones",
  price: 180000,
  image: "/placeholder.svg",
  rating: 0,
  reviews: 0,
  specs: {},
  description: "",
  inStock: true,
  variants: [
    { id: "xr-64-black", options: { Storage: "64GB", Color: "Black" }, price: 180000, inStock: true },
    { id: "xr-128-black", options: { Storage: "128GB", Color: "Black" }, price: 210000, inStock: true },
  ],
};

describe("cart product variants", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("keeps different variants as separate cart lines and totals their selected prices", () => {
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider });

    act(() => {
      result.current.addToCart(product, product.variants?.[0]);
      result.current.addToCart(product, product.variants?.[1]);
    });

    expect(result.current.items).toHaveLength(2);
    expect(result.current.totalPrice).toBe(390000);

    act(() => {
      result.current.updateQuantity(product.id, 2, "xr-64-black");
    });

    expect(result.current.totalPrice).toBe(570000);
    expect(JSON.parse(window.localStorage.getItem("jg-cart") || "[]")).toHaveLength(2);
  });
});
