import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getPublicProducts, resolveOrderItem } from "./catalog.mjs";

describe("public product catalog", () => {
  it("keeps drafts private while returning published products", () => {
    const products = [
      { id: "published", name: "Published product" },
      { id: "draft", name: "Unpriced variant", isDraft: true },
    ];

    assert.deepEqual(getPublicProducts(products), [products[0]]);
  });

  it("returns an empty public catalog for missing or invalid data", () => {
    assert.deepEqual(getPublicProducts(null), []);
    assert.deepEqual(getPublicProducts({}), []);
  });

  it("groups published storage and colour products into one listing and hides draft combinations", () => {
    const products = [
      {
        id: "xr-black",
        name: "iPhone XR 64GB - Black",
        brand: "Apple",
        category: "Phones",
        price: 180000,
        image: "/placeholder.svg",
        modelKey: "iphone-xr",
        unitPhotoPath: "/api/product-images/xr-black.webp",
        rating: 0,
        reviews: 0,
        specs: { Display: "6.1-inch LCD", Storage: "64GB", Color: "Black" },
        description: "iPhone XR",
        inStock: true,
        isDraft: false,
        variantGroupId: "iphone-xr",
        variantBaseName: "iPhone XR",
      },
      {
        id: "xr-red",
        name: "iPhone XR 128GB - Red",
        brand: "Apple",
        category: "Phones",
        price: 0,
        image: "/placeholder.svg",
        modelKey: "iphone-xr",
        rating: 0,
        reviews: 0,
        specs: { Display: "6.1-inch LCD", Storage: "128GB", Color: "Red" },
        description: "iPhone XR",
        inStock: false,
        isDraft: true,
        variantGroupId: "iphone-xr",
        variantBaseName: "iPhone XR",
      },
      { id: "headphones", name: "Headphones", isDraft: false },
    ];

    const catalog = getPublicProducts(products);
    assert.equal(catalog.length, 2);
    assert.equal(catalog[0].id, "iphone-xr");
    assert.equal(catalog[0].name, "iPhone XR");
    assert.equal(catalog[0].price, 180000);
    assert.equal(catalog[0].variants.length, 1);
    assert.deepEqual(catalog[0].variants[0].options, { Storage: "64GB", Color: "Black" });
    assert.equal(catalog[0].variants[0].unitPhotoPath, "/api/product-images/xr-black.webp");
    assert.equal(catalog[1].id, "headphones");
  });

  it("keeps a variant group out of the public catalog until one combination is priced and published", () => {
    const products = [
      { id: "draft", name: "iPhone XR 64GB - Black", price: 0, isDraft: true, variantGroupId: "iphone-xr" },
    ];

    assert.deepEqual(getPublicProducts(products), []);
  });

  it("uses the chosen in-stock variant price instead of a client-provided price", () => {
    const product = getPublicProducts([
      {
        id: "xr-black",
        name: "iPhone XR 64GB - Black",
        brand: "Apple",
        category: "Phones",
        price: 180000,
        specs: { Storage: "64GB", Color: "Black" },
        inStock: true,
        isDraft: false,
        variantGroupId: "iphone-xr",
        variantBaseName: "iPhone XR",
      },
    ])[0];

    assert.deepEqual(
      resolveOrderItem(product, { variantId: product.variants[0].id, quantity: 2, price: 1 }),
      {
        id: "iphone-xr",
        variantId: "xr-black",
        name: "iPhone XR (64GB / Black)",
        category: "Phones",
        price: 180000,
        quantity: 2,
      },
    );
    assert.equal(resolveOrderItem(product, { variantId: "unknown", quantity: 1 }), null);
    assert.equal(
      resolveOrderItem(
        { ...product, variants: product.variants.map((variant) => ({ ...variant, inStock: false })) },
        { variantId: product.variants[0].id, quantity: 1 },
      ),
      null,
    );
  });
});
