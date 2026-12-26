import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Gamepad2, Headphones, Laptop, Package, SlidersHorizontal, Smartphone, Sun, TabletSmartphone, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getCatalogCategories, matchesProductSearch } from "@/data/products";
import { useSiteData } from "@/contexts/SiteDataContext";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const sortOptions = ["Default", "Price: Low to High", "Price: High to Low", "Top Rated", "Newest"];
const categoryIcons = {
  Phones: Smartphone,
  Laptops: Laptop,
  Smartwatches: TabletSmartphone,
  Accessories: Package,
  Gaming: Gamepad2,
  Audio: Headphones,
  Solar: Sun,
};

const Shop = () => {
  const { products } = useSiteData();
  const categories = getCatalogCategories(products);
  const brands = [...new Set(products.map((product) => product.brand))];
  const [searchParams] = useSearchParams();
  const initCategory = searchParams.get("category") || "";
  const initBrand = searchParams.get("brand") || "";
  const initQuery = searchParams.get("query") || "";
  const dealsOnly = searchParams.get("deals") === "true";
  const [selectedCategory, setSelectedCategory] = useState(initCategory);
  const [selectedBrand, setSelectedBrand] = useState(initBrand);
  const [search, setSearch] = useState(initQuery);
  const [priceRange, setPriceRange] = useState([0, 5000000]);
  const [sortBy, setSortBy] = useState("Default");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "");
    setSelectedBrand(searchParams.get("brand") || "");
    setSearch(searchParams.get("query") || "");
  }, [searchParams]);

  const filtered = useMemo(() => {
    const result = products.filter((p) => {
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (dealsOnly && !p.originalPrice) return false;
      if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
      if (search && !matchesProductSearch(p, search)) return false;
      return true;
    });

    const sorted = [...result];

    switch (sortBy) {
      case "Price: Low to High": sorted.sort((a, b) => a.price - b.price); break;
      case "Price: High to Low": sorted.sort((a, b) => b.price - a.price); break;
      case "Top Rated": sorted.sort((a, b) => b.rating - a.rating); break;
    }
    return sorted;
  }, [products, selectedCategory, selectedBrand, priceRange, sortBy, search, dealsOnly]);

  const clearFilters = () => { setSelectedCategory(""); setSelectedBrand(""); setPriceRange([0, 5000000]); setSortBy("Default"); setSearch(""); };

  return (
    <main className="page-shell">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="break-words font-display text-2xl font-bold text-brand-navy sm:text-3xl">
              {dealsOnly ? "Deals" : selectedCategory || selectedBrand || "All Products"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{filtered.length} products found</p>
          </div>
          <Button type="button" aria-expanded={showFilters} variant="outline" className="min-h-11 w-full border-brand-blue text-brand-blue sm:w-auto md:hidden" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
          </Button>
        </div>

        <div className="flex flex-col gap-8 md:flex-row">
          {/* Filters Sidebar */}
          {showFilters && <button type="button" aria-label="Close filters" onClick={() => setShowFilters(false)} className="fixed inset-x-0 bottom-0 top-[72px] z-40 bg-brand-navy/50 backdrop-blur-sm md:hidden" />}
          <aside className={`${showFilters ? "translate-x-0" : "-translate-x-full"} fixed bottom-0 left-0 top-[72px] z-[45] w-[min(88vw,320px)] overflow-y-auto overscroll-contain bg-card p-4 pb-[env(safe-area-inset-bottom)] shadow-2xl transition-transform duration-200 md:static md:z-auto md:block md:w-64 md:translate-x-0 md:overflow-visible md:bg-transparent md:p-0 md:shadow-none md:transition-none`} aria-label="Product filters">
            <div className="mb-3 flex items-center justify-between md:hidden">
              <h2 className="text-lg font-bold text-brand-navy">Filters</h2>
              <button type="button" aria-label="Close filters" onClick={() => setShowFilters(false)} className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-brand-navy"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-5 rounded-2xl border border-border bg-surface-light p-5">
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-border bg-brand-white px-3 py-2 text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />

              <div>
                <h3 className="mb-3 font-display text-sm font-semibold text-brand-navy">Category</h3>
                <div className="space-y-2">
                  <button type="button" onClick={() => setSelectedCategory("")} className={`block min-h-11 w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${!selectedCategory ? "bg-brand-red text-brand-white" : "text-text-muted hover:bg-brand-white hover:text-brand-blue"}`}>All</button>
                  {categories.map((c) => {
                    const Icon = categoryIcons[c.name as keyof typeof categoryIcons] ?? Package;

                    return (
                    <button type="button" key={c.name} onClick={() => setSelectedCategory(c.name)} className={`flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${selectedCategory === c.name ? "bg-brand-red text-brand-white" : "text-text-muted hover:bg-brand-white hover:text-brand-blue"}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" /> {c.name}
                    </button>
                  )})}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-display text-sm font-semibold text-brand-navy">Brand</h3>
                <div className="space-y-2">
                  <button type="button" onClick={() => setSelectedBrand("")} className={`block min-h-11 w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${!selectedBrand ? "bg-brand-blue text-brand-white" : "text-text-muted hover:bg-brand-white hover:text-brand-blue"}`}>All Brands</button>
                  {brands.map((b) => (
                    <button type="button" key={b} onClick={() => setSelectedBrand(b)} className={`block min-h-11 w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${selectedBrand === b ? "bg-brand-blue text-brand-white" : "text-text-muted hover:bg-brand-white hover:text-brand-blue"}`}>{b}</button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-display text-sm font-semibold text-brand-navy">Sort By</h3>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-11 w-full rounded-lg border-border bg-brand-white text-sm text-brand-navy">
                    <SelectValue placeholder="Sort products" />
                  </SelectTrigger>
                  <SelectContent position="popper" className="z-[80] min-w-[var(--radix-select-trigger-width)]">
                    {sortOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button type="button" variant="outline" size="sm" className="w-full border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-brand-white" onClick={clearFilters}>
                <X className="h-3 w-3 mr-1" /> Clear Filters
              </Button>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:gap-5 xl:grid-cols-3">
                {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-surface-light py-20 text-center">
                <p className="text-muted-foreground text-lg">
                  {products.length === 0 ? "Products are being added to the store. Please check back soon." : "No products found"}
                </p>
                {products.length > 0 && <Button variant="outline" className="mt-4 border-border text-foreground" onClick={clearFilters}>Clear Filters</Button>}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Shop;
