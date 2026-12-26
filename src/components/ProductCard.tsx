import { Link, useNavigate } from "react-router-dom";
import { Star, ShoppingCart, Heart, BarChart3 } from "lucide-react";
import { Product } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useComparison } from "@/contexts/ComparisonContext";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/currency";
import ProductImage from "@/components/ProductImage";

const ProductCard = ({ product }: { product: Product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToComparison, isInComparison } = useComparison();
  const navigate = useNavigate();
  const wishlisted = isInWishlist(product.id);
  const comparing = isInComparison(product.id);

  const handleAdd = () => {
    if (product.variants?.length) {
      navigate(`/product/${product.id}`);
      return;
    }
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  const handleWishlist = () => {
    toggleWishlist(product);
    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  const handleCompare = () => {
    addToComparison(product);
  };

  return (
    <article className="premium-card group relative overflow-hidden">
      {product.badge && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-brand-red px-3 py-1 text-xs font-bold text-brand-white shadow-sm">
          {product.badge}
        </span>
      )}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button type="button" aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} onClick={handleWishlist}
          className={`flex h-11 w-11 items-center justify-center rounded-full bg-brand-white/95 shadow-sm transition-all ${wishlisted ? "text-brand-red" : "text-text-muted hover:text-brand-red"}`}>
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>
        <button type="button" aria-label={comparing ? `Remove ${product.name} from comparison` : `Compare ${product.name}`} onClick={handleCompare}
          className={`flex h-11 w-11 items-center justify-center rounded-full bg-brand-white/95 shadow-sm transition-all ${comparing ? "text-brand-blue" : "text-text-muted hover:text-brand-blue"}`}>
          <BarChart3 className="h-4 w-4" />
        </button>
      </div>

      <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`} className="block aspect-square overflow-hidden bg-surface-light">
        <ProductImage product={product} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105" />
      </Link>

      <div className="p-4 space-y-2">
        <p className="text-xs font-medium text-text-muted">{product.brand}</p>
        <Link to={`/product/${product.id}`} className="block min-h-10 font-display text-sm font-bold leading-5 text-brand-navy line-clamp-2 hover:text-brand-blue">
          <h3>{product.name}</h3>
        </Link>
        {(product.rating > 0 || product.reviews > 0) && (
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-brand-blue text-brand-blue" />
            <span className="text-xs text-text-muted">{product.rating} ({product.reviews})</span>
          </div>
        )}
        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <span className="block break-words font-display text-base font-bold text-brand-red sm:text-lg">
              {product.variants?.length ? "From " : ""}{formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>
          <button type="button" aria-label={product.variants?.length ? `Choose options for ${product.name}` : `Add ${product.name} to cart`} onClick={handleAdd}
            className={`flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-red px-3 text-sm font-medium text-brand-white transition-colors duration-200 hover:bg-brand-red-dark focus-visible:outline-brand-blue sm:w-11 sm:px-0 ${product.variants?.length ? "sm:w-auto sm:px-3" : ""}`}>
            <ShoppingCart className="h-4 w-4" />
            <span className="sm:hidden">{product.variants?.length ? "Options" : "Add"}</span>
            {product.variants?.length && <span className="hidden sm:inline">Options</span>}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
