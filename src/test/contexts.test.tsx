import { renderHook, act, render, screen } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ComparisonProvider, useComparison } from "@/contexts/ComparisonContext";
import { defaultProducts, getCatalogCategories, saveProducts, products, type Product } from "@/data/products";
import { defaultSiteContent } from "@/data/siteContent";
import Checkout from "@/pages/Checkout";
import Cart from "@/pages/Cart";

const testProducts: Product[] = [
  {
    id: "test-phone",
    name: "Test Phone",
    brand: "Example",
    category: "Phones",
    price: 2500,
    image: "/placeholder.svg",
    rating: 0,
    reviews: 0,
    specs: {},
    description: "",
    inStock: true,
  },
  {
    id: "test-laptop",
    name: "Test Laptop",
    brand: "Example",
    category: "Laptops",
    price: 5000,
    image: "/placeholder.svg",
    rating: 0,
    reviews: 0,
    specs: {},
    description: "",
    inStock: true,
  },
];

vi.mock("@/contexts/SiteDataContext", () => ({
  useSiteData: () => ({ siteContent: { whatsappNumber: "2348104015339" } }),
}));

vi.mock("@/contexts/CartContext", () => ({
  useCart: () => ({
    items: [{
      product: {
        id: "test-product",
        name: "Test Product",
        brand: "Johnson Gadgets",
        price: 2500,
        image: "https://example.com/test.jpg",
      },
      quantity: 1,
    }],
    totalPrice: 2500,
  }),
}));

describe("comparison context", () => {
  beforeEach(() => {
    window.localStorage.clear();
    saveProducts(testProducts);
  });

  it("restores saved items and persists new ones", () => {
    const savedProduct = products[0];
    window.localStorage.setItem("jg-comparison", JSON.stringify([savedProduct]));

    const { result } = renderHook(() => useComparison(), { wrapper: ComparisonProvider });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].id).toBe(savedProduct.id);

    act(() => {
      result.current.addToComparison(products[1]);
    });

    expect(JSON.parse(window.localStorage.getItem("jg-comparison") || "[]")).toHaveLength(2);
    expect(result.current.items).toHaveLength(2);
  });
});

describe("product admin storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    saveProducts(testProducts);
  });

  it("persists product updates from admin actions", () => {
    const updated = [...products];
    updated[0] = { ...updated[0], name: "Updated Device", price: 999999 };

    saveProducts(updated);

    expect(JSON.parse(window.localStorage.getItem("jg-products") || "[]")).toHaveLength(testProducts.length);
    expect(products[0].name).toBe("Updated Device");
    expect(products[0].price).toBe(999999);
  });

  it("includes admin-added product categories in the storefront category list", () => {
    const addedProduct = { ...testProducts[0], id: "added-camera", category: "Cameras" };
    const catalogCategories = getCatalogCategories([...testProducts, addedProduct]);

    expect(catalogCategories.find((category) => category.name === "Cameras")?.count).toBe(1);
    expect(catalogCategories.find((category) => category.name === "Solar")).toBeUndefined();
  });

  it("uses an empty catalog until products are added", () => {
    saveProducts([]);

    expect(defaultProducts).toEqual([]);
    expect(getCatalogCategories([])).toEqual([]);
    expect(products).toEqual([]);
    expect(JSON.parse(window.localStorage.getItem("jg-products") || "null")).toEqual([]);
  });
});

describe("site content defaults", () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  it("includes owner-editable business details", () => {
    expect(defaultSiteContent.businessName).toBe("Johnson Gadgets and Accessories");
    expect(defaultSiteContent.email).toBe("Johnsongadgetsandaccessories@gmail.com");
    expect(defaultSiteContent.whatsappNumber).toBe("2348104015339");
    expect(defaultSiteContent.address).toBe("Lagos, Nigeria");
  });

  it("includes owner-editable newsletter copy", () => {
    expect(defaultSiteContent.newsletterTitle).toBe("Stay in the Loop");
    expect(defaultSiteContent.newsletterDescription).toContain("exclusive deals");
    expect(defaultSiteContent.newsletterButton).toBe("Subscribe");
  });

  it("includes owner-editable SEO metadata", () => {
    expect(defaultSiteContent.siteTitle).toBe("Johnson Gadgets and Accessories");
    expect(defaultSiteContent.metaDescription).toContain("phones");
  });

  it("does not publish unverified solar listings in the default storefront catalog", () => {
    const solarProducts = defaultProducts.filter((product) => product.category === "Solar");

    expect(defaultProducts).toHaveLength(0);
    expect(solarProducts).toHaveLength(0);
  });

  it("offers a standard checkout route and a WhatsApp assistance route", () => {
    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    );

    expect(screen.getByText(/choose how you'd like to order/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue to checkout/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /chat on whatsapp for help/i })).toBeInTheDocument();
  });

  it("offers cart-specific WhatsApp help with the current item in the message", () => {
    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    const helpLink = screen.getByRole("link", { name: /chat on whatsapp for help/i });

    expect(helpLink).toHaveAttribute("href", expect.stringContaining("https://wa.me/2348104015339?text="));
    expect(decodeURIComponent(helpLink.getAttribute("href") || "")).toContain("Test Product x1");
  });
});
