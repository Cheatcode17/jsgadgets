import { useParams, Link, useNavigate } from "react-router-dom";
import { Star, ShoppingCart, Zap, ArrowLeft, Check, X as XIcon, Heart, BarChart3, ShieldCheck, Truck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSiteData } from "@/contexts/SiteDataContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useComparison } from "@/contexts/ComparisonContext";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import ProductCard from "@/components/ProductCard";
import StickyAddToCart from "@/components/StickyAddToCart";
import ScrollReveal from "@/components/ScrollReveal";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";
import ProductImage from "@/components/ProductImage";
import { getProductWithVariant } from "@/data/productVariants";

const ProductDetail = () => {
  const { id } = useParams();
  const { products } = useSiteData();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === id);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToComparison, isInComparison } = useComparison();
  const { recentItems, addViewed } = useRecentlyViewed();
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const variants = product?.variants ?? [];
  const defaultVariant = variants.find((variant) => variant.inStock) ?? variants[0];
  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId) ?? defaultVariant;
  const selectedProduct = product && selectedVariant ? getProductWithVariant(product, selectedVariant) : product;

  useEffect(() => {
    if (product) {
      addViewed(product);
    }
  }, [product, addViewed]);

  useEffect(() => {
    setSelectedVariantId(defaultVariant?.id || "");
  }, [product?.id, defaultVariant?.id]);

  useEffect(() => setSelectedImageIndex(0), [product?.id]);

  if (!product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
        <div className="text-center">
          <p className="mb-4 font-display text-2xl text-brand-navy">Product not found</p>
          <Button asChild variant="outline" className="border-brand-blue text-brand-blue"><Link to="/shop">Back to Shop</Link></Button>
        </div>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const comparing = isInComparison(product.id);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const recentFiltered = recentItems.filter((p) => p.id !== product.id).slice(0, 4);
  const displayProduct = selectedProduct || product;
  const galleryImages = [...new Set([
    ...(displayProduct.images || []),
    displayProduct.unitPhotoPath,
    displayProduct.image,
  ].filter((image): image is string => Boolean(image) && image !== "/placeholder.svg"))];
  const selectedGalleryImage = galleryImages[selectedImageIndex] || galleryImages[0] || displayProduct.image || "/placeholder.svg";
  const discount = displayProduct.originalPrice
    ? Math.round((1 - displayProduct.price / displayProduct.originalPrice) * 100)
    : 0;
  const variantOptionKeys = [...new Set(variants.flatMap((variant) => Object.keys(variant.options)))];
  const selectVariantOption = (key: string, value: string) => {
    const preferredOptions = { ...(selectedVariant?.options || {}), [key]: value };
    const matchingVariant = variants.find((variant) =>
      Object.entries(preferredOptions).every(([optionKey, optionValue]) => variant.options[optionKey] === optionValue),
    ) || variants.find((variant) => variant.options[key] === value);
    if (matchingVariant) setSelectedVariantId(matchingVariant.id);
  };
  const addSelectedVariantToCart = () => {
    if (!addToCart(product, selectedVariant)) {
      toast.error("Choose an available product option first");
      return;
    }
    toast.success(`${product.name}${selectedVariant ? ` (${Object.values(selectedVariant.options).join(" / ")})` : ""} added to cart`);
  };
  const highlights = [
    { label: "Free delivery", icon: Truck },
    { label: "2-year warranty", icon: ShieldCheck },
    { label: "Curated tech", icon: Sparkles },
  ];

  return (
    <main className="min-h-screen pt-24">
      <div className="container mx-auto px-4 py-8">
        <Link to="/shop" className="mb-6 inline-flex items-center text-sm text-text-muted transition-colors hover:text-brand-blue">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <ScrollReveal>
            <div className="overflow-hidden rounded-2xl border border-border bg-surface-light p-3 shadow-sm">
              <div className="overflow-hidden rounded-xl">
                <img src={selectedGalleryImage} alt={`${displayProduct.name} product view ${selectedImageIndex + 1}`} className="aspect-square h-full max-h-[640px] w-full object-contain" />
              </div>
              {galleryImages.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {galleryImages.map((image, index) => (
                    <button key={image} type="button" aria-label={`View image ${index + 1}`} aria-pressed={selectedImageIndex === index} onClick={() => setSelectedImageIndex(index)} className={`aspect-square overflow-hidden rounded-lg border-2 bg-brand-white p-1 ${selectedImageIndex === index ? "border-brand-blue" : "border-transparent hover:border-brand-blue/40"}`}>
                      <img src={image} alt="" className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold text-brand-blue">{product.brand}</p>
                <h1 className="mt-1 font-display text-3xl font-bold text-brand-navy md:text-4xl">{product.name}</h1>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < Math.floor(product.rating) ? "fill-brand-blue text-brand-blue" : "text-border"}`} />)}</div>
                  <span className="text-sm text-text-muted">{product.rating} ({product.reviews} reviews)</span>
                </div>
              </div>

              <div className="flex items-end gap-3 flex-wrap">
                <span className="font-display text-4xl font-bold text-brand-red">{formatCurrency(displayProduct.price)}</span>
                {displayProduct.originalPrice && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">{formatCurrency(displayProduct.originalPrice)}</span>
                    <span className="rounded-full bg-brand-red/10 px-2 py-0.5 text-sm font-semibold text-brand-red">-{discount}%</span>
                  </>
                )}
              </div>

              {variants.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {variantOptionKeys.map((key) => {
                    const values = [...new Set(variants.map((variant) => variant.options[key]).filter(Boolean))];
                    return (
                      <label key={key} className="space-y-1.5 text-sm font-medium text-brand-navy">
                        {key === "Color" ? "Colour" : key}
                        <Select value={selectedVariant?.options[key] || ""} onValueChange={(value) => selectVariantOption(key, value)}>
                          <SelectTrigger className="h-11 w-full rounded-lg border-border bg-brand-white text-brand-navy">
                            <SelectValue placeholder={`Choose ${key === "Color" ? "colour" : key}`} />
                          </SelectTrigger>
                          <SelectContent position="popper" className="z-[80]">
                            {values.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {highlights.map(({ label, icon: Icon }) => (
                  <div key={label} className="flex items-center gap-2 rounded-full border border-brand-blue/20 bg-brand-blue/5 px-3 py-1.5 text-xs text-text-muted">
                    <Icon className="h-3.5 w-3.5 text-brand-blue" />
                    {label}
                  </div>
                ))}
              </div>

              <p className="leading-relaxed text-text-muted">{product.description}</p>

              <div className="flex items-center gap-2">
                {displayProduct.inStock ? (
                  <span className="flex items-center gap-1 text-sm font-medium text-brand-blue"><Check className="h-4 w-4" /> In Stock</span>
                ) : (
                  <span className="flex items-center gap-1 text-sm font-medium text-brand-red"><XIcon className="h-4 w-4" /> Out of Stock</span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button size="lg" className="flex-1 bg-brand-red font-semibold text-brand-white hover:bg-brand-red-dark"
                  disabled={!displayProduct.inStock}
                  onClick={addSelectedVariantToCart}>
                  <ShoppingCart className="h-4 w-4 mr-2" /> Add to Cart
                </Button>
                <Button size="lg" className="flex-1 bg-brand-navy font-semibold text-brand-white hover:bg-brand-blue"
                  disabled={!displayProduct.inStock}
                  onClick={() => { addSelectedVariantToCart(); navigate("/checkout"); }}>
                  <Zap className="h-4 w-4 mr-2" /> Buy Now
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className={`flex-1 border-brand-blue ${wishlisted ? "text-brand-red" : "text-brand-blue"}`}
                  onClick={() => { toggleWishlist(product); toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist"); }}>
                  <Heart className={`h-4 w-4 mr-2 ${wishlisted ? "fill-current" : ""}`} /> {wishlisted ? "Wishlisted" : "Add to Wishlist"}
                </Button>
                <Button variant="outline" className={`flex-1 border-brand-blue ${comparing ? "bg-brand-blue text-brand-white" : "text-brand-blue"}`}
                  onClick={() => addToComparison(product)}>
                  <BarChart3 className="h-4 w-4 mr-2" /> Compare
                </Button>
              </div>

              <div className="rounded-2xl border border-border bg-surface-light p-6">
                <h3 className="mb-4 font-display font-semibold text-brand-navy">Specifications</h3>
                <div className="space-y-3">
                  {Object.entries(displayProduct.specs).map(([key, val]) => (
                    <div key={key} className="flex justify-between text-sm border-b border-border pb-2 last:border-0">
                      <span className="text-text-muted">{key}</span>
                      <span className="font-medium text-brand-navy">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {related.length > 0 && (
          <ScrollReveal className="mt-16">
            <h2 className="mb-6 font-display text-2xl font-bold text-brand-navy">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </ScrollReveal>
        )}

        {recentFiltered.length > 0 && (
          <ScrollReveal className="mt-16">
            <h2 className="mb-6 font-display text-2xl font-bold text-brand-navy">Recently Viewed</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentFiltered.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </ScrollReveal>
        )}
      </div>

      <StickyAddToCart product={product} variant={selectedVariant} />
    </main>
  );
};

export default ProductDetail;
