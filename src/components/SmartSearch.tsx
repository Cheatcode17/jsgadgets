import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, Clock } from "lucide-react";
import { useSiteData } from "@/contexts/SiteDataContext";
import { matchesProductSearch } from "@/data/products";
import { formatCurrency } from "@/lib/currency";
import ProductImage from "@/components/ProductImage";

const SmartSearch = () => {
  const { products } = useSiteData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("jg-recent-searches") || "[]"); }
    catch { return []; }
  });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const normalizedQuery = query.toLowerCase().trim();
  const results = normalizedQuery.length > 0
    ? products.filter((product) => matchesProductSearch(product, normalizedQuery)).slice(0, 6)
    : [];

  const brandSuggestions = normalizedQuery.length > 0
    ? [...new Set(products.map((p) => p.brand))].filter((b) => b.toLowerCase().includes(normalizedQuery)).slice(0, 3)
    : [];

  const categorySuggestions = normalizedQuery.length > 0
    ? [...new Set(products.map((p) => p.category))].filter((c) => c.toLowerCase().includes(normalizedQuery)).slice(0, 3)
    : [];

  const saveSearch = (term: string) => {
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("jg-recent-searches", JSON.stringify(updated));
  };

  const handleSearchSubmit = (term: string) => {
    const trimmedTerm = term.trim();
    if (!trimmedTerm) return;
    saveSearch(trimmedTerm);
    setOpen(false);
    setQuery("");
    navigate(`/shop?query=${encodeURIComponent(trimmedTerm)}`);
  };

  return (
    <div ref={ref} className="relative">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSearchSubmit(query);
        }}
        className="flex items-center gap-2 bg-muted/60 backdrop-blur-sm border border-border rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-primary/50 transition-all w-48 lg:w-72"
      >
        <button type="submit" aria-label="Search" className="shrink-0 text-muted-foreground hover:text-foreground">
          <Search className="h-4 w-4" />
        </button>
        <input
          type="text"
          role="combobox"
          aria-label="Search products"
          aria-expanded={open}
          aria-controls="smart-search-results"
          aria-activedescendant={activeIndex >= 0 ? `smart-search-result-${activeIndex}` : undefined}
          placeholder="Search gadgets..."
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActiveIndex(-1); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") { setOpen(false); setActiveIndex(-1); }
            if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActiveIndex((index) => Math.min(index + 1, results.length - 1)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => Math.max(index - 1, 0)); }
            if (event.key === "Enter" && activeIndex >= 0 && results[activeIndex]) {
              event.preventDefault();
              const selected = results[activeIndex];
              saveSearch(selected.name);
              setOpen(false); setQuery(""); navigate(`/product/${selected.id}`);
            }
          }}
          className="bg-transparent text-foreground placeholder:text-muted-foreground text-sm w-full outline-none"
        />
        {query && (
          <button type="button" onClick={() => { setQuery(""); setOpen(false); }} className="text-muted-foreground hover:text-foreground">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && (query.length > 0 || recentSearches.length > 0) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 min-w-[min(300px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-brand-white shadow-xl animate-scale-in">
          {query.length === 0 && recentSearches.length > 0 && (
            <div className="p-3">
              <p className="text-xs text-muted-foreground font-medium mb-2 flex items-center gap-1"><Clock className="h-3 w-3" /> Recent Searches</p>
              {recentSearches.map((s) => (
                <button type="button" key={s} onClick={() => { setQuery(s); saveSearch(s); }}
                  className="block w-full rounded-md px-2 py-1.5 text-left text-sm text-foreground transition-colors hover:bg-muted/50 hover:text-brand-blue">{s}</button>
              ))}
            </div>
          )}

          {(brandSuggestions.length > 0 || categorySuggestions.length > 0) && (
            <div className="p-3 border-b border-border">
              {brandSuggestions.map((b) => (
                <Link key={b} to={`/shop?brand=${b}`} onClick={() => { saveSearch(b); setOpen(false); setQuery(""); }}
                  className="block px-2 py-1 text-xs text-muted-foreground hover:text-brand-blue">Brand: <span className="font-medium text-foreground">{b}</span></Link>
              ))}
              {categorySuggestions.map((c) => (
                <Link key={c} to={`/shop?category=${c}`} onClick={() => { saveSearch(c); setOpen(false); setQuery(""); }}
                  className="block px-2 py-1 text-xs text-muted-foreground hover:text-brand-blue">Category: <span className="font-medium text-foreground">{c}</span></Link>
              ))}
            </div>
          )}

          {results.length > 0 && (
            <div id="smart-search-results" role="listbox" aria-label="Product suggestions" className="p-2">
              {results.map((p, index) => (
                <Link key={p.id} id={`smart-search-result-${index}`} role="option" aria-selected={activeIndex === index} to={`/product/${p.id}`} onClick={() => { saveSearch(p.name); setOpen(false); setQuery(""); }}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${activeIndex === index ? "bg-brand-blue/10" : "hover:bg-muted/50"}`}>
                  <ProductImage product={p} className="aspect-square w-10 rounded-md object-contain" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.brand} - {formatCurrency(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {query.length > 0 && results.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">No products found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartSearch;
