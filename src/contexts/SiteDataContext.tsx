import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaultProducts, type Product } from "@/data/products";
import { defaultSiteContent, type SiteContent } from "@/data/siteContent";

interface SiteDataContextValue {
  products: Product[];
  siteContent: SiteContent;
  saveProducts: (products: Product[]) => Promise<void>;
  saveSiteContent: (content: SiteContent) => Promise<void>;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

async function loadJson(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Request failed: ${path}`);
  return response.json();
}

export async function loadSiteData() {
  const [productsResponse, contentResponse] = await Promise.all([
    loadJson("/api/products").catch(() => loadJson("/products.json")).catch(() => null),
    loadJson("/api/site-content").catch(() => null),
  ]);
  return {
    products: Array.isArray(productsResponse?.products)
      ? productsResponse.products as Product[]
      : defaultProducts,
    siteContent: {
      ...defaultSiteContent,
      ...(contentResponse?.content || {}),
      blogPosts: Array.isArray(contentResponse?.content?.blogPosts) ? contentResponse.content.blogPosts : [],
    } as SiteContent,
  };
}

async function writeAdminData<T>(path: string, key: string, value: T) {
  const response = await fetch(path, {
    method: "PUT",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ [key]: value }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not save changes");
}

export const SiteDataProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [siteContent, setSiteContent] = useState<SiteContent>(defaultSiteContent);

  const refresh = async () => {
    try {
      const data = await loadSiteData();
      setProducts(data.products);
      setSiteContent(data.siteContent);
    } catch {
      setProducts(defaultProducts);
      setSiteContent(defaultSiteContent);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const saveProducts = async (nextProducts: Product[]) => {
    await writeAdminData("/api/admin/products", "products", nextProducts);
    setProducts(nextProducts.filter((product) => product.isDraft !== true));
  };

  const saveSiteContent = async (nextContent: SiteContent) => {
    await writeAdminData("/api/admin/site-content", "content", nextContent);
    setSiteContent(nextContent);
  };

  return (
    <SiteDataContext.Provider value={{ products, siteContent, saveProducts, saveSiteContent, refresh }}>
      {children}
    </SiteDataContext.Provider>
  );
};

export function useSiteData() {
  const context = useContext(SiteDataContext);
  if (!context) throw new Error("useSiteData must be used within SiteDataProvider");
  return context;
}