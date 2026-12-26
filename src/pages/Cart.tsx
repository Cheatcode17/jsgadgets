import { Link } from "react-router-dom";
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useSiteData } from "@/contexts/SiteDataContext";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatCurrency } from "@/lib/currency";
import ProductImage from "@/components/ProductImage";
import { getProductWithVariant, getVariantOptionsLabel } from "@/data/productVariants";
import { getCartItemKey } from "@/data/cartItems";

const Cart = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { siteContent } = useSiteData();
  const whatsappNumber = siteContent.whatsappNumber.replace(/\D/g, "");
  const whatsappMessage = [
    "Hello Johnson Gadgets, I have a question or need help with my cart:",
    "",
    ...items.map(({ product, variant, quantity }) => {
      const variantLabel = variant ? ` (${getVariantOptionsLabel(variant)})` : "";
      return `${product.name}${variantLabel} x${quantity} - ${formatCurrency((variant?.price ?? product.price) * quantity)}`;
    }),
    "",
    `Cart subtotal: ${formatCurrency(totalPrice)}`,
    "Please help me confirm product details, availability, delivery, or the next step to order. Thank you!",
  ].join("\n");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 pt-20">
        <div className="text-center space-y-4">
          <ShoppingBag className="mx-auto h-16 w-16 text-brand-blue" />
          <h1 className="font-display text-2xl font-bold text-brand-navy">Your cart is empty</h1>
          <p className="text-text-muted">Start adding some gadgets!</p>
          <Button asChild className="bg-brand-red text-brand-white hover:bg-brand-red-dark">
            <Link to="/shop">Browse Products</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="container mx-auto px-4 py-8">
        <Link to="/shop" className="mb-6 inline-flex items-center text-sm text-text-muted transition-colors hover:text-brand-blue">
          <ArrowLeft className="h-4 w-4 mr-1" /> Continue Shopping
        </Link>
        <h1 className="mb-8 font-display text-3xl font-bold text-brand-navy">Shopping Cart ({totalItems})</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, variant, quantity }) => {
              const displayProduct = variant ? getProductWithVariant(product, variant) : product;
              const variantLabel = variant ? getVariantOptionsLabel(variant) : "";
              return (
              <div key={getCartItemKey(product.id, variant?.id)} className="grid grid-cols-[72px_minmax(0,1fr)] gap-3 rounded-2xl border border-border bg-brand-white p-3 shadow-sm sm:grid-cols-[88px_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-4 sm:p-4">
                <Link to={`/product/${product.id}`}>
                  <ProductImage product={displayProduct} className="aspect-square h-20 w-20 rounded-xl bg-surface-light object-contain" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${product.id}`} className="block truncate font-display font-semibold text-brand-navy transition-colors hover:text-brand-blue">{product.name}</Link>
                  <p className="text-sm text-muted-foreground">{product.brand}</p>
                  {variantLabel && <p className="text-xs text-muted-foreground">{variantLabel}</p>}
                  <p className="mt-1 font-bold text-brand-red">{formatCurrency(displayProduct.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQuantity(product.id, quantity - 1, variant?.id)} className="flex h-11 w-11 items-center justify-center rounded-md bg-surface-light text-brand-navy transition-colors hover:bg-brand-blue hover:text-brand-white"><Minus className="h-4 w-4" /></button>
                  <span className="w-8 text-center text-sm font-medium text-foreground">{quantity}</span>
                  <button type="button" aria-label={`Increase ${product.name} quantity`} onClick={() => updateQuantity(product.id, quantity + 1, variant?.id)} className="flex h-11 w-11 items-center justify-center rounded-md bg-surface-light text-brand-navy transition-colors hover:bg-brand-blue hover:text-brand-white"><Plus className="h-4 w-4" /></button>
                </div>
                <p className="w-28 text-right font-display font-bold text-brand-red">{formatCurrency(displayProduct.price * quantity)}</p>
                <button type="button" aria-label={`Remove ${product.name} from cart`} onClick={() => removeFromCart(product.id, variant?.id)} className="flex h-11 w-11 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-brand-red/10 hover:text-brand-red"><Trash2 className="h-4 w-4" /></button>
              </div>
            );})}
          </div>

          <div className="h-fit space-y-4 rounded-2xl border border-border bg-surface-light p-6">
            <h3 className="font-display text-lg font-semibold text-brand-navy">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatCurrency(totalPrice)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>{totalPrice > FREE_SHIPPING_THRESHOLD ? "Free" : formatCurrency(SHIPPING_FEE)}</span></div>
              <div className="border-t border-border pt-2 flex justify-between font-display font-bold text-foreground text-lg">
                <span>Total</span>
                <span>{formatCurrency(totalPrice > FREE_SHIPPING_THRESHOLD ? totalPrice : totalPrice + SHIPPING_FEE)}</span>
              </div>
            </div>
            <Button asChild className="w-full bg-brand-red font-semibold text-brand-white hover:bg-brand-red-dark" size="lg">
              <Link to="/checkout">Proceed to Checkout</Link>
            </Button>
            <div className="border-t border-border pt-4">
              <p className="text-sm font-semibold text-brand-navy">Need product or order help?</p>
              <p className="mt-1 text-xs text-muted-foreground">Ask a question or get quick assistance on WhatsApp.</p>
              <Button asChild variant="outline" className="mt-3 w-full border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-brand-white">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-4 w-4" /> Chat on WhatsApp for help
                </a>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center">Free shipping on orders over {formatCurrency(FREE_SHIPPING_THRESHOLD)}</p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Cart;
