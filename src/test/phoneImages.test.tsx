import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PhoneImage from "@/components/PhoneImage";
import ProductImage from "@/components/ProductImage";
import {
  getPhoneModelImagePath,
  getPhoneModelKeyForName,
  isIPhoneProduct,
  phoneModels,
} from "@/data/phoneModels";
import { proposePhoneModelKey } from "../../scripts/propose-phone-model-backfill.mjs";

describe("phone model image lookup", () => {
  it("resolves every seeded model to a valid public image path", () => {
    expect(phoneModels).toHaveLength(23);
    for (const model of phoneModels) {
      const resolved = getPhoneModelImagePath(model.model_key);
      expect(resolved).toMatch(/^\/(placeholder\.svg|phone-images\/)/);
    }
  });

  it("uses the same model image regardless of storage size", () => {
    expect(proposePhoneModelKey("iPhone 12 Pro 128GB", phoneModels)).toBe("iphone-12-pro");
    expect(proposePhoneModelKey("iPhone 12 Pro 512 GB", phoneModels)).toBe("iphone-12-pro");
    expect(getPhoneModelKeyForName("iPhone 12 Pro 128GB")).toBe("iphone-12-pro");
    expect(getPhoneModelImagePath("iphone-12-pro")).toBe("/placeholder.svg");
  });

  it("uses iPhone images only for iPhone products", () => {
    expect(isIPhoneProduct({ name: "iPhone 14 Pro Max 256GB", category: "Phones" })).toBe(true);
    expect(isIPhoneProduct({ name: "Samsung Galaxy S24 Ultra", category: "Phones" })).toBe(false);
    expect(getPhoneModelKeyForName("iPhone 16 Pro Max")).toBe("iphone-16-pro-max");
  });

  it("never resolves Pro or Pro Max to an unrelated standard model image", () => {
    expect(getPhoneModelImagePath("iphone-14-pro-max")).toBe("/phone-images/pexels/iphone-14-pro-max.jpg");
    expect(getPhoneModelImagePath("iphone-14-pro-max")).not.toBe("/phone-images/iphone-14.webp");
  });

  it("uses the placeholder for a missing model key or a missing model image", () => {
    const { rerender } = render(<PhoneImage modelKey={null} alt="Unknown phone" />);
    expect(screen.getByAltText("Unknown phone")).toHaveAttribute("src", "/placeholder.svg");

    rerender(<PhoneImage modelKey="iphone-7" alt="iPhone 7" />);
    const image = screen.getByAltText("iPhone 7");
    expect(image).toHaveAttribute("src", "/phone-images/pexels/iphone-7.jpg");
    fireEvent.error(image);
    expect(image).toHaveAttribute("src", "/placeholder.svg");
  });

  it("falls back from a failed unit photo to the model image and then placeholder", () => {
    render(
      <PhoneImage
        modelKey="iphone-11-pro-max"
        unitPhotoUrl="/api/phone-images/units/unit-photo.webp"
        alt="iPhone 11 Pro Max"
      />,
    );
    const image = screen.getByAltText("iPhone 11 Pro Max");

    expect(image).toHaveAttribute("src", "/api/phone-images/units/unit-photo.webp");
    fireEvent.error(image);
    expect(image).toHaveAttribute("src", "/placeholder.svg");
  });

  it("uses an uploaded image for non-iPhone products", () => {
    render(
      <ProductImage
        product={{
          id: "laptop-1",
          name: "Laptop",
          brand: "Example",
          category: "Laptops",
          price: 100,
          image: "/api/product-images/12345678-1234-1234-1234-123456789abc.webp",
          rating: 5,
          reviews: 0,
          specs: {},
          description: "",
          inStock: true,
        }}
      />,
    );

    expect(screen.getByAltText("Laptop")).toHaveAttribute(
      "src",
      "/api/product-images/12345678-1234-1234-1234-123456789abc.webp",
    );
  });

  it("accepts generic uploaded product photos for iPhones", () => {
    render(
      <PhoneImage
        modelKey="iphone-11-pro-max"
        unitPhotoUrl="/api/product-images/12345678-1234-1234-1234-123456789abc.webp"
        alt="iPhone 11 Pro Max"
      />,
    );

    expect(screen.getByAltText("iPhone 11 Pro Max")).toHaveAttribute(
      "src",
      "/api/product-images/12345678-1234-1234-1234-123456789abc.webp",
    );
  });
});
