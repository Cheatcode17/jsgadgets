import { Link } from "react-router-dom";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/currency";
import ProductImage from "@/components/ProductImage";

const Wishlist = () => {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
        <div className="text-center space-y-4">
          <Heart className="mx-auto h-16 w-16 text-brand-blue" />
          <h1 className="font-display text-2xl font-bold text-brand-navy">Your wishlist is empty</h1>
          <p className="text-text-muted">Save products you love for later</p>
          <Button asChild className="bg-brand-red text-brand-white hover:bg-brand-red-dark">
            <Link to="/shop">Browse Products</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-24">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 font-display text-3xl font-bold text-brand-navy">Wishlist ({items.length})</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <div key={product.id} className="group overflow-hidden rounded-2xl border border-border bg-brand-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
              <Link to={`/product/${product.id}`}>
                <div className="aspect-square overflow-hidden bg-surface-light">
                  <ProductImage product={product} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105" />
                </div>
              </Link>
              <div className="p-4 space-y-2">
                <p className="text-xs text-text-muted">{product.brand}</p>
                <h3 className="truncate font-display font-semibold text-brand-navy">{product.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-bold text-brand-red">{formatCurrency(product.price)}</span>
                  {product.originalPrice && <span className="text-sm text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>}
                </div>
                <div className="flex gap-2 pt-2">
                  {product.variants?.length ? (
                    <Button asChild size="sm" className="flex-1 bg-brand-red text-brand-white hover:bg-brand-red-dark">
                      <Link to={`/product/${product.id}`}><ShoppingCart className="h-3.5 w-3.5 mr-1" /> Choose options</Link>
                    </Button>
                  ) : (
                    <Button size="sm" className="flex-1 bg-brand-red text-brand-white hover:bg-brand-red-dark"
                      onClick={() => { addToCart(product); toast.success(`${product.name} added to cart`); }}>
                      <ShoppingCart className="h-3.5 w-3.5 mr-1" /> Add to Cart
                    </Button>
                  )}
                  <Button size="sm" variant="outline" aria-label={`Remove ${product.name} from wishlist`} className="border-brand-red text-brand-red hover:bg-brand-red/10"
                    onClick={() => removeFromWishlist(product.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Wishlist;
