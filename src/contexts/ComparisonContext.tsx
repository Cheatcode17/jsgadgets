import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Product } from "@/data/products";
import { toast } from "sonner";

interface ComparisonContextType {
  items: Product[];
  addToComparison: (product: Product) => void;
  removeFromComparison: (productId: string) => void;
  isInComparison: (productId: string) => boolean;
  clearComparison: () => void;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

export const ComparisonProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem("jg-comparison");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("jg-comparison", JSON.stringify(items));
  }, [items]);

  const addToComparison = (product: Product) => {
    setItems((prev) => {
      if (prev.length >= 4) {
        toast.error("You can compare up to 4 products");
        return prev;
      }
      if (prev.some((i) => i.id === product.id)) {
        toast.info("Already in comparison");
        return prev;
      }
      toast.success(`${product.name} added to comparison`);
      return [...prev, product];
    });
  };

  const removeFromComparison = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== productId));
  };

  const isInComparison = (productId: string) => items.some((i) => i.id === productId);
  const clearComparison = () => setItems([]);

  return (
    <ComparisonContext.Provider value={{ items, addToComparison, removeFromComparison, isInComparison, clearComparison }}>
      {children}
    </ComparisonContext.Provider>
  );
};

export const useComparison = () => {
  const ctx = useContext(ComparisonContext);
  if (!ctx) throw new Error("useComparison must be used within ComparisonProvider");
  return ctx;
};
