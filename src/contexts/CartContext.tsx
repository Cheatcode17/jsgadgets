import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Product, ProductVariant } from "@/data/products";
import { getCartItemKey } from "@/data/cartItems";

interface CartItem {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, variant?: ProductVariant) => boolean;
  removeFromCart: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("jg-cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("jg-cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, variant?: ProductVariant) => {
    if (product.variants?.length && !product.variants.some((option) => option.id === variant?.id)) return false;
    if (!product.variants?.length && variant) return false;

    const itemKey = getCartItemKey(product.id, variant?.id);
    setItems((prev) => {
      const existing = prev.find((item) => getCartItemKey(item.product.id, item.variant?.id) === itemKey);
      if (existing) {
        return prev.map((item) => getCartItemKey(item.product.id, item.variant?.id) === itemKey
          ? { ...item, quantity: item.quantity + 1 }
          : item);
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
    return true;
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    const itemKey = getCartItemKey(productId, variantId);
    setItems((prev) => prev.filter((item) => getCartItemKey(item.product.id, item.variant?.id) !== itemKey));
  };
  const updateQuantity = (productId: string, quantity: number, variantId?: string) => {
    if (quantity <= 0) return removeFromCart(productId, variantId);
    const itemKey = getCartItemKey(productId, variantId);
    setItems((prev) => prev.map((item) => getCartItemKey(item.product.id, item.variant?.id) === itemKey
      ? { ...item, quantity }
      : item));
  };
  const clearCart = () => setItems([]);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + (i.variant?.price ?? i.product.price) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
