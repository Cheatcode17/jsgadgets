import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { ComparisonProvider } from "@/contexts/ComparisonContext";
import { SiteDataProvider, useSiteData } from "@/contexts/SiteDataContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Index from "./pages/Index";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import Comparison from "./pages/Comparison";
import Blog from "./pages/Blog";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const MetadataUpdater = () => {
  const { siteContent } = useSiteData();
  const location = useLocation();

  useEffect(() => {
    const routeMetadata: Record<string, { title: string; description: string }> = {
      "/": { title: siteContent.siteTitle, description: siteContent.metaDescription },
      "/shop": {
        title: "Shop Phones, Laptops & Accessories | Johnson Gadgets",
        description: "Browse phones, laptops, audio gear, and everyday tech from Johnson Gadgets in Lagos, Nigeria.",
      },
      "/about": {
        title: "About Johnson Gadgets | Lagos, Nigeria",
        description: "Learn about Johnson Gadgets and find technology for everyday life, from phones and laptops to audio and useful accessories.",
      },
      "/contact": {
        title: "Contact Johnson Gadgets | Lagos, Nigeria",
        description: "Contact the Johnson Gadgets team in Lagos to ask about product availability, delivery, and your order.",
      },
      "/blog": {
        title: "Tech Journal | Johnson Gadgets",
        description: "Read the latest updates and articles from Johnson Gadgets in Lagos, Nigeria.",
      },
    };
    const metadata = routeMetadata[location.pathname] ?? {
      title: siteContent.siteTitle,
      description: siteContent.metaDescription,
    };
    const canonicalUrl = `${window.location.origin}${location.pathname}`;
    const isPrivatePage = ["/admin", "/cart", "/checkout", "/wishlist", "/compare"].includes(location.pathname);

    document.title = metadata.title;

    const existingMeta = document.querySelector('meta[name="description"]');
    if (existingMeta) {
      existingMeta.setAttribute("content", metadata.description);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = metadata.description;
      document.head.appendChild(meta);
    }

    document.querySelector('meta[property="og:title"]')?.setAttribute("content", metadata.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", metadata.description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", canonicalUrl);
    document.querySelector('meta[property="og:image"]')?.setAttribute("content", `${window.location.origin}/og-image.jpg`);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", metadata.title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", metadata.description);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute("content", `${window.location.origin}/og-image.jpg`);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", isPrivatePage ? "noindex, nofollow" : "index, follow, max-image-preview:large");

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute("href", canonicalUrl);
    } else {
      const link = document.createElement("link");
      link.rel = "canonical";
      link.href = canonicalUrl;
      document.head.appendChild(link);
    }
  }, [location.pathname, siteContent]);

  return null;
};

const AppShell = () => {
  const location = useLocation();
  const isAdmin = location.pathname === "/admin";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  return (
    <>
      {!isAdmin && <a className="skip-link" href="#main-content">Skip to content</a>}
      <MetadataUpdater />
      <Toaster />
      <Sonner />
      {!isAdmin && <Navbar />}
      <div id="main-content" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/compare" element={<Comparison />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {!isAdmin && <Footer />}
    </>
  );
};

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="jg-theme">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
      <CartProvider>
        <WishlistProvider>
          <ComparisonProvider>
            <SiteDataProvider>
              <BrowserRouter>
                <AppShell />
              </BrowserRouter>
            </SiteDataProvider>
          </ComparisonProvider>
        </WishlistProvider>
      </CartProvider>
          </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
