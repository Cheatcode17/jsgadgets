import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3, ShoppingCart, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useComparison } from "@/contexts/ComparisonContext";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/currency";
import ProductImage from "@/components/ProductImage";

const Comparison = () => {
  const { items, removeFromComparison, clearComparison } = useComparison();
  const { addToCart } = useCart();

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
        <div className="text-center space-y-4">
          <BarChart3 className="mx-auto h-16 w-16 text-brand-blue" />
          <h1 className="font-display text-2xl font-bold text-brand-navy">No products to compare</h1>
          <p className="text-text-muted">Add products from the shop to compare them side by side.</p>
          <Button asChild className="bg-brand-red text-brand-white hover:bg-brand-red-dark">
            <Link to="/shop">Browse Products</Link>
          </Button>
        </div>
      </main>
    );
  }

  const allSpecs = [...new Set(items.flatMap((p) => Object.keys(p.specs)))];

  const addAllToCart = () => {
    const directProducts = items.filter((product) => !product.variants?.length);
    directProducts.forEach((product) => addToCart(product));
    const optionCount = items.length - directProducts.length;
    if (directProducts.length === 0) {
      toast.info("Open each product to choose its options before adding it to your cart");
    } else {
      toast.success(`${directProducts.length} products added${optionCount ? `; choose options for ${optionCount} more` : ""}`);
    }
  };

  return (
    <main className="min-h-screen pt-24">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link to="/shop" className="mb-2 inline-flex items-center text-sm text-text-muted hover:text-brand-blue">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Shop
            </Link>
            <h1 className="font-display text-3xl font-bold text-brand-navy">Compare Products ({items.length}/4)</h1>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={addAllToCart} className="bg-brand-red text-brand-white hover:bg-brand-red-dark">
              <ShoppingCart className="h-4 w-4 mr-1" /> Add All to Cart
            </Button>
            <Button size="sm" variant="outline" className="border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-brand-white" onClick={clearComparison}>Clear All</Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr>
                <th className="text-left p-3 text-sm text-muted-foreground font-medium w-32">Feature</th>
                {items.map((p) => (
                  <th key={p.id} className="p-3 text-center">
                    <div className="relative space-y-3 rounded-xl border border-border bg-brand-white p-4">
                      <button type="button" aria-label={`Remove ${p.name} from comparison`} onClick={() => removeFromComparison(p.id)}
                        className="absolute right-2 top-2 rounded-md p-1 text-text-muted hover:bg-brand-red/10 hover:text-brand-red">
                        <X className="h-4 w-4" />
                      </button>
                      <Link to={`/product/${p.id}`}>
                        <ProductImage product={p} className="aspect-square w-24 rounded-lg object-contain mx-auto" />
                      </Link>
                      <p className="font-display font-semibold text-sm text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.brand}</p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border">
                <td className="p-3 text-sm text-muted-foreground font-medium">Price</td>
                {items.map((p) => (
                  <td key={p.id} className="p-3 text-center">
                    <span className="font-display text-lg font-bold text-brand-red">{formatCurrency(p.price)}</span>
                    {p.originalPrice && <span className="text-xs text-muted-foreground line-through ml-2">{formatCurrency(p.originalPrice)}</span>}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-border">
                <td className="p-3 text-sm text-muted-foreground font-medium">Rating</td>
                {items.map((p) => (
                  <td key={p.id} className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Star className="h-4 w-4 fill-brand-blue text-brand-blue" />
                      <span className="text-sm text-foreground">{p.rating}</span>
                      <span className="text-xs text-muted-foreground">({p.reviews})</span>
                    </div>
                  </td>
                ))}
              </tr>
              <tr className="border-t border-border">
                <td className="p-3 text-sm text-muted-foreground font-medium">Stock</td>
                {items.map((p) => (
                  <td key={p.id} className="p-3 text-center text-sm">
                    <span className={p.inStock ? "font-medium text-brand-blue" : "font-medium text-brand-red"}>{p.inStock ? "In Stock" : "Out of Stock"}</span>
                  </td>
                ))}
              </tr>
              {allSpecs.map((spec) => {
                const values = items.map((p) => p.specs[spec] || "-");
                const allSame = values.every((v) => v === values[0]);

                return (
                  <tr key={spec} className="border-t border-border">
                    <td className="p-3 text-sm text-muted-foreground font-medium">{spec}</td>
                    {items.map((p, i) => (
                      <td key={p.id} className={`p-3 text-center text-sm ${!allSame && values[i] !== "-" ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                        {values[i]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default Comparison;
