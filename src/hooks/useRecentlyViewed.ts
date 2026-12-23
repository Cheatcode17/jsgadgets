import { useState, useEffect } from "react";
import { Product } from "@/data/products";

const MAX_RECENT = 8;

export const useRecentlyViewed = () => {
  const [items, setItems] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem("jg-recently-viewed");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("jg-recently-viewed", JSON.stringify(items));
  }, [items]);

  const addViewed = (product: Product) => {
    setItems((prev) => {
      const filtered = prev.filter((i) => i.id !== product.id);
      return [product, ...filtered].slice(0, MAX_RECENT);
    });
  };

  return { recentItems: items, addViewed };
};
