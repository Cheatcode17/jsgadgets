import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProductDetail from "@/pages/ProductDetail";
import { formatCurrency } from "@/lib/currency";

const mocks = vi.hoisted(() => ({
  addToCart: vi.fn(() => true),
  product: {
    id: "iphone-xr",
    name: "iPhone XR",
    brand: "Apple",
    category: "Phones",
    price: 180000,
    image: "/placeholder.svg",
    modelKey: "iphone-xr",
    unitPhotoPath: null,
    rating: 0,
    reviews: 0,
    specs: { Display: "6.1-inch Liquid Retina LCD" },
    description: "iPhone XR",
    inStock: true,
    variants: [
      {
        id: "xr-64-black",
        options: { Storage: "64GB", Color: "Black" },
        price: 180000,
        unitPhotoPath: "/api/product-images/xr-black.webp",
        inStock: true,
      },
      {
        id: "xr-128-black",
        options: { Storage: "128GB", Color: "Black" },
        price: 210000,
        unitPhotoPath: "/api/product-images/xr-128-black.webp",
        inStock: true,
      },
    ],
  },
}));

vi.mock("@/contexts/SiteDataContext", () => ({
  useSiteData: () => ({ products: [mocks.product] }),
}));

vi.mock("@/contexts/CartContext", () => ({
  useCart: () => ({ addToCart: mocks.addToCart }),
}));

vi.mock("@/contexts/WishlistContext", () => ({
  useWishlist: () => ({ isInWishlist: () => false, toggleWishlist: vi.fn() }),
}));

vi.mock("@/contexts/ComparisonContext", () => ({
  useComparison: () => ({ addToComparison: vi.fn(), isInComparison: () => false }),
}));

vi.mock("@/hooks/useRecentlyViewed", () => ({
  useRecentlyViewed: () => ({ recentItems: [], addViewed: vi.fn() }),
}));

vi.mock("@/components/ScrollReveal", () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe("product detail variants", () => {
  beforeEach(() => {
    mocks.addToCart.mockClear();
  });

  it("updates the displayed price and adds the selected variant to the cart", () => {
    render(
      <MemoryRouter initialEntries={["/product/iphone-xr"]}>
        <Routes>
          <Route path="/product/:id" element={<ProductDetail />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText(formatCurrency(180000))).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Storage"), { target: { value: "128GB" } });

    expect(screen.getByText(formatCurrency(210000))).toBeTruthy();
    expect(screen.getAllByText("128GB")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Add to Cart" }));

    expect(mocks.addToCart).toHaveBeenCalledWith(
      mocks.product,
      mocks.product.variants[1],
    );
  });
});
