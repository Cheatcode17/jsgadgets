import { ShoppingCart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product, ProductVariant } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/currency";
import { useEffect, useState } from "react";
import ProductImage from "@/components/ProductImage";
import { getProductWithVariant } from "@/data/productVariants";

interface StickyAddToCartProps {
  product: Product;
  variant?: ProductVariant;
}

const StickyAddToCart = ({ product, variant }: StickyAddToCartProps) => {
  const { addToCart } = useCart();
  const [visible, setVisible] = useState(false);
  const displayProduct = variant ? getProductWithVariant(product, variant) : product;

  useEffect(() => {
    const handler = () => setVisible(window.scrollY > 500);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  if (!visible || !displayProduct.inStock) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-brand-white/95 shadow-lg backdrop-blur-md animate-fade-in">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <ProductImage product={displayProduct} className="aspect-square w-10 rounded-md object-contain hidden sm:block" />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-brand-navy">{product.name}</p>
            <p className="font-bold text-brand-red">{formatCurrency(displayProduct.price)}</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button size="sm" className="bg-brand-red text-brand-white hover:bg-brand-red-dark"
            onClick={() => { addToCart(product, variant); toast.success("Added to cart"); }}>
            <ShoppingCart className="h-4 w-4 mr-1" /> Add
          </Button>
          <Button size="sm" className="bg-brand-navy text-brand-white hover:bg-brand-blue"
            onClick={() => { addToCart(product, variant); toast.success("Proceeding to checkout"); }}>
            <Zap className="h-4 w-4 mr-1" /> Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StickyAddToCart;
