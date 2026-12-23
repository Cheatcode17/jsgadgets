import { Link } from "react-router-dom";
import { ShoppingCart, Menu, X, Heart, BarChart3 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useComparison } from "@/contexts/ComparisonContext";
import SmartSearch from "@/components/SmartSearch";
import { useState } from "react";

const Navbar = () => {
  const { totalItems } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { items: comparisonItems } = useComparison();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-border bg-brand-white/95 shadow-sm backdrop-blur-md">
      <div className="container mx-auto flex h-[76px] items-center justify-between gap-4 px-4">
        <Link to="/" aria-label="Home" className="group flex shrink-0 items-center">
          <img src="/logo.png" alt="Johnson Gadgets and Accessories" className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14" />
        </Link>

        <div className="hidden items-center gap-5 lg:flex">
          <Link to="/" className="text-sm font-semibold text-brand-navy transition-colors hover:text-brand-blue">Home</Link>
          <Link to="/shop" className="text-sm font-semibold text-brand-navy transition-colors hover:text-brand-blue">Shop</Link>
          <Link to="/blog" className="text-sm font-semibold text-brand-navy transition-colors hover:text-brand-blue">Blog</Link>
          <Link to="/about" className="text-sm font-semibold text-brand-navy transition-colors hover:text-brand-blue">About</Link>
          <Link to="/contact" className="text-sm font-semibold text-brand-navy transition-colors hover:text-brand-blue">Contact</Link>
        </div>

        <div className="hidden max-w-xs flex-1 xl:block">
          <SmartSearch />
        </div>

        <div className="flex items-center gap-0 sm:gap-2">
          {comparisonItems.length > 0 && (
            <Link to="/compare" aria-label={`Compare ${comparisonItems.length} products`} title="Compare products" className="relative hidden h-11 w-11 items-center justify-center rounded-md text-brand-navy transition-colors hover:bg-surface-light hover:text-brand-blue sm:flex">
              <BarChart3 className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-blue text-xs font-bold text-brand-white">
                {comparisonItems.length}
              </span>
            </Link>
          )}
          <Link to="/wishlist" aria-label="Wishlist" title="Wishlist" className="relative flex h-11 w-11 items-center justify-center rounded-md text-brand-navy transition-colors hover:bg-surface-light hover:text-brand-blue">
            <Heart className="h-5 w-5" />
            {wishlistItems.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-xs font-bold text-brand-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>
          <Link to="/cart" aria-label={`Cart, ${totalItems} items`} title="Shopping cart" className="relative flex h-11 w-11 items-center justify-center rounded-md text-brand-navy transition-colors hover:bg-surface-light hover:text-brand-blue">
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-red text-xs font-bold text-brand-white animate-scale-in">
                {totalItems}
              </span>
            )}
          </Link>
          <Link to="/shop" className="hidden rounded-md bg-brand-red px-4 py-2.5 text-sm font-bold text-brand-white shadow-sm transition-colors hover:bg-brand-red-dark focus-visible:outline-brand-blue sm:inline-flex">Shop Now</Link>
          <button type="button" aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileOpen} aria-controls="mobile-navigation" className="flex h-11 w-11 items-center justify-center rounded-md text-brand-navy transition-colors hover:bg-surface-light focus-visible:outline-brand-blue lg:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="border-t border-border bg-brand-white shadow-lg animate-fade-in lg:hidden">
          <div className="container mx-auto space-y-3 px-4 py-4">
            <div className="pb-3"><SmartSearch /></div>
            {[
              { to: "/", label: "Home" }, { to: "/shop", label: "Shop" }, { to: "/blog", label: "Blog" },
              { to: "/about", label: "About Us" }, { to: "/contact", label: "Contact Us" },
              { to: "/wishlist", label: "Wishlist" }, { to: "/compare", label: "Compare" },
            ].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="block rounded-md py-2 text-sm font-semibold text-brand-navy transition-colors hover:bg-surface-light hover:text-brand-blue">{l.label}</Link>
            ))}
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="inline-flex rounded-md bg-brand-red px-5 py-3 text-sm font-bold text-brand-white hover:bg-brand-red-dark">Shop Now</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
