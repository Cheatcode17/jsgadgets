import { afterEach, describe, expect, it, vi } from "vitest";
import { loadSiteData } from "@/contexts/SiteDataContext";

const sampleProduct = {
  id: "snapshot-phone",
  name: "Snapshot Phone",
  brand: "Example",
  category: "Phones",
  price: 250000,
  image: "/placeholder.svg",
  rating: 0,
  reviews: 0,
  specs: {},
  description: "",
  inStock: true,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("public catalog fallback", () => {
  it("loads the static product snapshot when the API is unavailable", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === "/api/products") throw new Error("API unavailable");
      if (String(input) === "/products.json") return { ok: true, json: async () => ({ products: [sampleProduct] }) };
      throw new Error("Site content API unavailable");
    });
    vi.stubGlobal("fetch", fetchMock);

    const data = await loadSiteData();

    expect(data.products).toEqual([sampleProduct]);
    expect(data.siteContent.businessName).toBe("Johnson Gadgets and Accessories");
  });
});