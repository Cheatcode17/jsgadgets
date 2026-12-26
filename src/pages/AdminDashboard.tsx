import { useEffect, useMemo, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { DollarSign, ShoppingCart, Package, Users, TrendingUp, AlertTriangle, Plus, Edit, Trash2, LogOut, LockKeyhole, Search, ImagePlus, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/products";
import { useSiteData } from "@/contexts/SiteDataContext";
import { defaultSiteContent, type BlogPost, type SiteContent } from "@/data/siteContent";
import { starterBlogPosts } from "@/pages/Blog";
import { formatCurrency } from "@/lib/currency";
import { toast } from "sonner";
import ProductImage from "@/components/ProductImage";
import { getPhoneModelKeyForName, isIPhoneProduct, phoneModels } from "@/data/phoneModels";
import { createVariantCombinations } from "@/data/productVariants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ThemeToggle from "@/components/ThemeToggle";

const COLORS = ["var(--brand-red)", "var(--brand-blue)", "var(--brand-blue-light)", "var(--brand-navy)"];

const statusColors: Record<string, string> = {
  paid: "text-brand-blue bg-brand-blue/10",
  pending: "text-muted-foreground bg-muted",
  refunded: "text-destructive bg-destructive/10",
  cancelled: "text-muted-foreground bg-muted",
  verification_failed: "text-destructive bg-destructive/10",
};

interface AdminOrder {
  txRef: string;
  status: string;
  amount: number;
  currency: string;
  customer: { name: string; email: string; phone?: string };
  shippingAddress: string;
  items: Array<{ id: string; name: string; category?: string; price: number; quantity: number }>;
  createdAt: string;
  updatedAt?: string;
  paidAt?: string;
  paymentReference?: string;
}

type ProductTableEntry =
  | { kind: "product"; product: Product }
  | { kind: "group"; groupId: string; label: string; brand: string; products: Product[] };

const emptyProductForm = {
  id: "",
  name: "",
  brand: "",
  category: "Phones",
  price: 0,
  originalPrice: 0,
  image: "/placeholder.svg",
  modelKey: null,
  unitPhotoPath: null,
  rating: 4.5,
  reviews: 0,
  specs: { Storage: "", RAM: "", Display: "" },
  description: "",
  inStock: true,
  badge: "",
  isDraft: false,
};

const AdminDashboard = () => {
  const { products, siteContent, saveProducts, saveSiteContent } = useSiteData();
  const [tab, setTab] = useState<"overview" | "products" | "orders" | "content">("overview");
  const [productList, setProductList] = useState<Product[]>(products);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [siteDraft, setSiteDraft] = useState<SiteContent>({ ...defaultSiteContent, ...siteContent, blogPosts: siteContent.blogPosts.length ? siteContent.blogPosts : starterBlogPosts });
  const [selectedPostId, setSelectedPostId] = useState("");
  const [blogDraft, setBlogDraft] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Product>(emptyProductForm);
  const [productSearch, setProductSearch] = useState("");
  const [expandedVariantGroups, setExpandedVariantGroups] = useState<Set<string>>(() => new Set(["iphone-xr"]));
  const [variantStorageInput, setVariantStorageInput] = useState("");
  const [variantColorInput, setVariantColorInput] = useState("");
  const [productPhotoFile, setProductPhotoFile] = useState<File | null>(null);
  const [productPhotoFiles, setProductPhotoFiles] = useState<File[]>([]);
  const [productPhotoPreview, setProductPhotoPreview] = useState("");
  const isIPhone = isIPhoneProduct({ name: formState.name, category: formState.category });
  const expectedModelKey = isIPhone ? getPhoneModelKeyForName(formState.name) : null;
  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLocaleLowerCase();
    if (!query) return productList;
    return productList.filter((product) =>
      `${product.name} ${product.brand} ${product.category}`.toLocaleLowerCase().includes(query),
    );
  }, [productList, productSearch]);
  const productTableEntries = useMemo(() => {
    const entries: ProductTableEntry[] = [];
    const seenGroups = new Set<string>();

    for (const product of filteredProducts) {
      if (!product.variantGroupId) {
        entries.push({ kind: "product", product });
        continue;
      }
      if (seenGroups.has(product.variantGroupId)) continue;
      seenGroups.add(product.variantGroupId);
      const groupedProducts = filteredProducts.filter((candidate) => candidate.variantGroupId === product.variantGroupId);
      entries.push({
        kind: "group",
        groupId: product.variantGroupId,
        label: product.variantBaseName || product.name,
        brand: product.brand,
        products: groupedProducts,
      });
    }

    return entries;
  }, [filteredProducts]);

  useEffect(() => setSiteDraft({ ...defaultSiteContent, ...siteContent, blogPosts: siteContent.blogPosts.length ? siteContent.blogPosts : starterBlogPosts }), [siteContent]);
  useEffect(() => {
    if (!productPhotoFile) {
      setProductPhotoPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(productPhotoFile);
    setProductPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [productPhotoFile]);

  const loadOrders = async () => {
    const response = await fetch("/api/admin/orders", { credentials: "same-origin" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load orders");
    setOrders(result.orders || []);
  };

  const loadAdminProducts = async () => {
    const response = await fetch("/api/admin/products", { credentials: "same-origin" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load products");
    const adminProducts = Array.isArray(result.products) ? result.products as Product[] : [];
    setProductList(adminProducts);
    if (adminProducts.some((product) => product.isDraft)) setTab("products");
  };

  useEffect(() => {
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((response) => response.json())
      .then(async (result) => {
        if (result.authenticated) {
          await Promise.all([loadOrders(), loadAdminProducts()]);
          setAuthenticated(true);
        }
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Could not load admin data"))
      .finally(() => setCheckingSession(false));
  }, []);

  const paidOrders = useMemo(() => orders.filter((order) => order.status === "paid"), [orders]);
  const revenue = paidOrders.reduce((sum, order) => sum + order.amount, 0);
  const averageOrderValue = paidOrders.length ? revenue / paidOrders.length : 0;
  const customerCount = new Set(orders.map((order) => order.customer.email.toLowerCase())).size;
  const stats = [
    { label: "Confirmed Revenue", value: formatCurrency(revenue), icon: DollarSign },
    { label: "Order Requests", value: orders.length.toLocaleString(), icon: ShoppingCart },
    { label: "Avg. Paid Order", value: formatCurrency(averageOrderValue), icon: TrendingUp },
    { label: "Customers", value: customerCount.toLocaleString(), icon: Users },
  ];
  const revenueData = Array.from({ length: 12 }, (_, monthIndex) => {
    const date = new Date(new Date().getFullYear(), monthIndex, 1);
    const monthOrders = paidOrders.filter((order) => {
      const paidDate = new Date(order.paidAt || order.updatedAt || order.createdAt);
      return paidDate.getFullYear() === date.getFullYear() && paidDate.getMonth() === monthIndex;
    });
    return { month: date.toLocaleString("en", { month: "short" }), revenue: monthOrders.reduce((sum, order) => sum + order.amount, 0) };
  });
  const categoryTotals = new Map<string, number>();
  paidOrders.forEach((order) => order.items.forEach((item) => {
    const category = item.category || "Other";
    categoryTotals.set(category, (categoryTotals.get(category) || 0) + item.price * item.quantity);
  }));
  const categoryData = [...categoryTotals].map(([name, value]) => ({ name, value }));
  const productSales = new Map<string, number>();
  paidOrders.forEach((order) => order.items.forEach((item) => {
    productSales.set(item.id, (productSales.get(item.id) || 0) + item.quantity);
  }));
  const topProducts = [...productList]
    .map((product) => ({ product, sold: productSales.get(product.id) || 0 }))
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5);

  const persistProducts = async (nextProducts: Product[]) => {
    setSaving(true);
    try {
      await saveProducts(nextProducts);
      setProductList(nextProducts);
      toast.success("Products saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save products");
    } finally {
      setSaving(false);
    }
  };

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sign in failed");
      setPassword("");
      await Promise.all([loadOrders(), loadAdminProducts()]);
      setAuthenticated(true);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Sign in failed");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
    setAuthenticated(false);
    setOrders([]);
    setProductList(products.filter((product) => product.isDraft !== true));
    setTab("overview");
  };

  const updateOrderStatus = async (order: AdminOrder, status: "paid" | "refunded" | "cancelled") => {
    const paymentReference = status === "paid" ? window.prompt("Enter payment confirmation/reference:") : "";
    if (status === "paid" && paymentReference === null) return;
    if (status === "paid" && !paymentReference.trim()) return toast.error("A payment confirmation/reference is required");
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.txRef)}/status`, {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, paymentReference }),
    });
    const result = await response.json();
    if (!response.ok) return toast.error(result.error || "Could not update order");
    await loadOrders();
    toast.success(`Order marked ${status}`);
  };

  const saveContent = async () => {
    setSaving(true);
    try {
      const contentToSave = blogDraft && siteDraft.blogPosts.some((post) => post.id === blogDraft.id)
        ? { ...siteDraft, blogPosts: siteDraft.blogPosts.map((post) => post.id === blogDraft.id ? blogDraft : post) }
        : siteDraft;
      await saveSiteContent(contentToSave);
      toast.success("Storefront content saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save site content");
    } finally {
      setSaving(false);
    }
  };

  const addBlogPost = () => {
    const post: BlogPost = {
      id: `post-${Date.now()}`,
      title: "New article",
      excerpt: "",
      image: "",
      date: new Date().toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" }),
      readTime: "3 min read",
      category: "Guides",
      content: [""],
      takeaway: "",
    };
    setSiteDraft((current) => ({ ...current, blogPosts: [...current.blogPosts, post] }));
    setSelectedPostId(post.id);
    setBlogDraft(post);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setProductPhotoFile(null);
    setProductPhotoFiles([]);
    setProductPhotoPreview("");
    setVariantStorageInput("");
    setVariantColorInput("");
    setFormState({ ...emptyProductForm, images: [] });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingId(product.id);
    setProductPhotoFile(null);
    setProductPhotoFiles([]);
    setProductPhotoPreview("");
    setVariantStorageInput("");
    setVariantColorInput("");

    const existingImages = [...new Set([
      ...(Array.isArray(product.images) ? product.images : []),
      product.unitPhotoPath,
      product.image,
    ].filter((image): image is string => Boolean(image) && image !== "/placeholder.svg"))];

    setFormState({
      ...product,
      originalPrice: product.originalPrice ?? 0,
      isDraft: product.isDraft ?? false,
      modelKey: product.modelKey ?? null,
      unitPhotoPath: product.unitPhotoPath ?? null,
      images: existingImages,
      image: existingImages[0] || product.image || "/placeholder.svg",
      specs: { ...product.specs },
    });
    setIsFormOpen(true);
  };

  const handleDelete = (productId: string) => {
    const nextProducts = productList.filter((p) => p.id !== productId);
    persistProducts(nextProducts);
  };

  const handleSave = async () => {
    const variantCombinations = createVariantCombinations(variantStorageInput, variantColorInput);
    if (variantCombinations.length > 100) {
      toast.error("Create no more than 100 variants at a time");
      return;
    }
    if (!formState.name.trim()) {
      toast.error("Enter a product name");
      return;
    }
    if (!formState.category.trim()) {
      toast.error("Enter a product category");
      return;
    }
    if (!Number.isFinite(Number(formState.price)) || Number(formState.price) < 0) {
      toast.error("Enter a valid product price");
      return;
    }
    if (!formState.isDraft && variantCombinations.length === 0 && Number(formState.price) <= 0) {
      toast.error("Enter a price before publishing this product");
      return;
    }
    if (expectedModelKey && formState.modelKey !== expectedModelKey) {
      toast.error("Choose the iPhone model that matches the product name");
      return;
    }

    setSaving(true);
    try {
      let unitPhotoPath = formState.unitPhotoPath || null;
      let productImage = formState.image || "/placeholder.svg";
      let galleryImages = Array.isArray(formState.images) ? [...formState.images] : [];

      const selectedPhotos = productPhotoFiles.length > 0
        ? productPhotoFiles
        : productPhotoFile
          ? [productPhotoFile]
          : [];

      for (const photo of selectedPhotos) {
        const extension = photo.name.split(".").pop()?.toLowerCase();
        const contentType = photo.type || ({
          webp: "image/webp",
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
          png: "image/png",
        } as Record<string, string>)[extension || ""];
        if (!contentType || !["image/webp", "image/jpeg", "image/png"].includes(contentType)) {
          throw new Error("Choose only WebP, JPEG, or PNG product photos");
        }

        const uploadResponse = await fetch("/api/admin/product-images", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": contentType },
          body: photo,
        });
        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok) throw new Error(uploadResult.error || "Could not upload the product photos");

        if (!galleryImages.includes(uploadResult.imagePath)) {
          galleryImages.push(uploadResult.imagePath);
        }

        if (galleryImages.length === 1 || productImage === "/placeholder.svg") {
          productImage = uploadResult.imagePath;
        }

        if (isIPhone && !unitPhotoPath) unitPhotoPath = uploadResult.imagePath;
      }

      if (galleryImages.length === 0) galleryImages = productImage && productImage !== "/placeholder.svg" ? [productImage] : [];
      if (galleryImages.length > 0) {
        const [primaryImage] = galleryImages;
        productImage = primaryImage;
        if (isIPhone && !unitPhotoPath) unitPhotoPath = primaryImage;
      }

      const cleanedProduct: Product = {
        ...formState,
        id: formState.id || `prod-${Date.now()}`,
        image: productImage,
        images: galleryImages,
        modelKey: expectedModelKey ? formState.modelKey : null,
        unitPhotoPath: isIPhone ? unitPhotoPath : null,
        price: Number(formState.price) || 0,
        originalPrice: Number(formState.originalPrice) || undefined,
        rating: Number(formState.rating) || 0,
        reviews: Number(formState.reviews) || 0,
        specs: Object.fromEntries(
          Object.entries(formState.specs).filter(([, value]) => value && value.trim() !== ""),
        ),
        isDraft: Boolean(formState.isDraft),
      };

      const variantGroupId = formState.variantGroupId || `variant-${Date.now()}`;
      const variantBaseName = formState.variantBaseName || formState.name.trim();
      const productToSave = variantCombinations.length
        ? { ...cleanedProduct, variantGroupId, variantBaseName }
        : cleanedProduct;
      const productsAfterSave = editingId
        ? productList.map((product) => (product.id === editingId ? { ...product, ...productToSave } : product))
        : variantCombinations.length
          ? productList
          : [productToSave, ...productList];
      const existingVariantKeys = new Set(
        productList
          .filter((product) => product.variantGroupId === variantGroupId)
          .map((product) => `${product.specs.Storage || ""}|${product.specs.Color || ""}`.toLocaleLowerCase()),
      );
      const newVariants = variantCombinations
        .filter(({ storage, color }) => !existingVariantKeys.has(`${storage || formState.specs.Storage || ""}|${color || ""}`.toLocaleLowerCase()))
        .map(({ storage, color }, index): Product => {
          const variantSpecs = {
            ...productToSave.specs,
            ...(storage ? { Storage: storage } : {}),
            ...(color ? { Color: color } : {}),
          };
          return {
            ...productToSave,
            id: `prod-${Date.now()}-${index}`,
            name: `${variantBaseName}${storage ? ` ${storage}` : ""}${color ? ` - ${color}` : ""}`,
            price: 0,
            originalPrice: undefined,
            inStock: false,
            isDraft: true,
            variantGroupId,
            variantBaseName,
            specs: variantSpecs,
          };
        });
      const nextProducts = [...productsAfterSave, ...newVariants];

      await saveProducts(nextProducts);
      setProductList(nextProducts);
      if (newVariants.length) {
        setExpandedVariantGroups((current) => new Set([...current, variantGroupId]));
      }
      toast.success(newVariants.length
        ? `Saved product and grouped ${newVariants.length} variants. Edit each to enter its price and publish.`
        : formState.isDraft
          ? "Draft saved. It will stay hidden until you publish it."
          : "Product saved");
      setIsFormOpen(false);
      setEditingId(null);
      setProductPhotoFile(null);
      setVariantStorageInput("");
      setVariantColorInput("");
      setFormState(emptyProductForm);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const renderProductRow = (product: Product, isVariant = false) => (
    <tr key={product.id} className="border-b border-border last:border-0 hover:bg-muted/20">
      <td className="p-4">
        <div className={`flex items-center gap-3 ${isVariant ? "pl-6" : ""}`}>
          <ProductImage product={product} className="aspect-square h-10 w-10 rounded-md object-contain" />
          <div>
            <p className="text-sm font-medium text-foreground">{product.name}</p>
            <p className="text-xs text-muted-foreground">{product.brand}</p>
          </div>
        </div>
      </td>
      <td className="p-4 text-sm text-muted-foreground">{product.category}</td>
      <td className="p-4 text-sm font-medium text-foreground">
        {product.isDraft && product.price <= 0 ? <span className="text-text-muted">Set price before publishing</span> : formatCurrency(product.price)}
      </td>
      <td className="p-4">
        {product.isDraft ? (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-800">Draft · hidden</span>
        ) : product.inStock ? (
          <span className="rounded-full bg-brand-blue/10 px-2 py-1 text-xs text-brand-blue">In Stock</span>
        ) : (
          <span className="text-xs text-destructive bg-destructive/10 px-2 py-1 rounded-full flex items-center gap-1 w-fit">
            <AlertTriangle className="h-3 w-3" /> Out of Stock
          </span>
        )}
      </td>
      <td className="p-4 text-right">
        <div className="flex justify-end gap-1">
          <button type="button" aria-label={`Edit ${product.name}`} className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-text-muted hover:bg-brand-blue/10 hover:text-brand-blue" onClick={() => handleOpenEdit(product)}><Edit className="h-4 w-4" /><span>Edit</span></button>
          <button type="button" aria-label={`Delete ${product.name}`} className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-text-muted hover:bg-brand-red/10 hover:text-brand-red" onClick={() => handleDelete(product.id)}><Trash2 className="h-4 w-4" /><span>Delete</span></button>
        </div>
      </td>
    </tr>
  );

  if (checkingSession) return <div className="pt-20 min-h-screen" />;

  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen items-start justify-center bg-surface-light px-4 pt-24">
        <div className="absolute right-4 top-4"><ThemeToggle /></div>
        <form onSubmit={handleLogin} className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-brand-white p-7 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-brand-blue/10 p-3 text-brand-blue"><LockKeyhole className="h-5 w-5" /></div>
            <div><h1 className="font-display text-2xl font-bold text-brand-navy">Admin sign in</h1><p className="text-sm text-text-muted">Johnson Gadgets Management</p></div>
          </div>
          <label className="block space-y-1.5 text-sm text-text-muted">Username
            <input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} className="mt-1 w-full rounded-md border border-border bg-brand-white px-3 py-2.5 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue" />
          </label>
          <label className="block space-y-1.5 text-sm text-text-muted">Password
            <input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-md border border-border bg-brand-white px-3 py-2.5 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue" />
          </label>
          {loginError && <p role="alert" className="text-sm text-destructive">{loginError}</p>}
          <Button type="submit" disabled={saving} className="w-full bg-brand-red text-brand-white hover:bg-brand-red-dark">{saving ? "Signing in..." : "Sign in"}</Button>
        </form>
      </div>
    );
  }

  return (
    <main className="min-h-screen pt-24">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-brand-navy sm:text-3xl">Admin Dashboard</h1>
            <p className="text-sm text-text-muted">Johnson Gadgets Management</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <div className="sm:order-none"><ThemeToggle /></div>
            {(["overview", "products", "orders", "content"] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                className={`min-h-11 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${tab === t ? "bg-brand-blue text-brand-white shadow-sm" : "border border-border text-text-muted hover:bg-surface-light hover:text-brand-blue"}`}>
                {t === "content" ? "Site Content" : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
            <Button variant="outline" size="sm" onClick={handleLogout} className="col-span-2 min-h-11 border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-brand-white sm:col-span-1"><LogOut className="mr-2 h-4 w-4" />Sign out</Button>
          </div>
        </div>

        {tab === "overview" && (
          <div className="space-y-8 animate-fade-in">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((s) => (
                    <div key={s.label} className="rounded-2xl border border-border bg-brand-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-text-muted">{s.label}</p>
                      <p className="mt-1 font-display text-2xl font-bold text-brand-navy">{s.value}</p>
                      <p className="mt-1 text-xs text-text-muted">{s.label === "Confirmed Revenue" ? `${paidOrders.length} paid orders` : s.label === "Order Requests" ? `${orders.filter((order) => order.status === "pending").length} awaiting payment` : "Based on saved order records"}</p>
                    </div>
                    <div className="rounded-lg bg-brand-blue/10 p-3"><s.icon className="h-5 w-5 text-brand-blue" /></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-border bg-brand-white p-5 shadow-sm sm:p-6 lg:col-span-2">
                <h3 className="mb-4 font-display font-semibold text-brand-navy">Revenue Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(v) => `NGN ${v / 1000000}m`} />
                    <Tooltip contentStyle={{ background: "var(--brand-white)", border: "1px solid var(--border)", borderRadius: "12px", color: "var(--brand-navy)" }} />
                    <Line type="monotone" dataKey="revenue" stroke="var(--brand-red)" strokeWidth={3} dot={{ fill: "var(--brand-blue)", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-2xl border border-border bg-brand-white p-5 shadow-sm sm:p-6">
                <h3 className="mb-4 font-display font-semibold text-brand-navy">Sales by Category</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "var(--brand-white)", border: "1px solid var(--border)", borderRadius: "12px", color: "var(--brand-navy)" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 flex flex-wrap gap-3">
                  {categoryData.length > 0 ? categoryData.map((category, index) => (
                    <div key={category.name} className="flex items-center gap-1.5 text-xs text-text-muted">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />{category.name}
                    </div>
                  )) : <p className="text-xs text-text-muted">No paid sales yet</p>}
                </div>
              </div>
            </div>

            {/* Top Products */}
            <div className="rounded-2xl border border-border bg-brand-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 font-display font-semibold text-brand-navy">Top Selling Products</h3>
              <div className="space-y-3">
                {topProducts.map(({ product: p, sold }, i) => (
                  <div key={p.id} className="flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-surface-light">
                    <span className="w-6 text-sm font-bold text-text-muted">#{i + 1}</span>
                    <ProductImage product={p} className="aspect-square h-10 w-10 rounded-md bg-surface-light object-contain" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-brand-navy">{p.name}</p>
                      <p className="text-xs text-text-muted">{p.brand}</p>
                    </div>
                    <span className="text-sm font-bold text-brand-red">{formatCurrency(p.price)}</span>
                    <span className="text-xs text-text-muted">{sold} sold</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-brand-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-navy">Product catalogue</h2>
                <p className="mt-1 text-sm text-text-muted">Variants are grouped under one product and shown as choices on its shop page. Edit each option to set its price, stock, and photo.</p>
              </div>
              <Button size="sm" className="w-full bg-brand-red text-brand-white hover:bg-brand-red-dark sm:w-auto" onClick={handleOpenAdd}><Plus className="mr-1 h-4 w-4" /> Add a product</Button>
            </div>

            {isFormOpen && (
              <div className="space-y-5 rounded-2xl border border-border bg-brand-white p-4 shadow-sm sm:p-6">
                <div>
                  <h3 className="font-display text-xl font-semibold text-brand-navy">{editingId ? "Edit product" : "Add a product"}</h3>
                  <p className="mt-1 text-sm text-text-muted">Enter the product details, add a photo, then save. Fields marked required must be completed.</p>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                  <div className="space-y-5">
                    <section className="space-y-3 rounded-xl border border-border p-4">
                      <div>
                        <h4 className="font-medium text-brand-navy">1. Basic information</h4>
                        <p className="text-xs text-text-muted">The name, brand, and category shoppers will see.</p>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="space-y-1 text-sm font-medium text-foreground sm:col-span-2">
                          Product name <span className="text-destructive">*</span>
                          <input required value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="e.g. iPhone 14 Pro" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Brand
                          <input value={formState.brand} onChange={(e) => setFormState({ ...formState, brand: e.target.value })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="e.g. Apple" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Category <span className="text-destructive">*</span>
                          <input required value={formState.category} onChange={(e) => setFormState({ ...formState, category: e.target.value })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="e.g. Phones, Laptops" />
                        </label>
                      </div>
                    </section>

                    <section className="space-y-3 rounded-xl border border-border p-4">
                      <div>
                        <h4 className="font-medium text-brand-navy">2. Price and stock</h4>
                        <p className="text-xs text-text-muted">Enter amounts in Nigerian naira (NGN).</p>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Selling price (NGN) {formState.isDraft ? "(can be added later)" : <span className="text-destructive">*</span>}
                          <input required={!formState.isDraft} min="0" type="number" value={formState.price} onChange={(e) => setFormState({ ...formState, price: Number(e.target.value) })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="e.g. 850000" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Previous price (optional)
                          <input min="0" type="number" value={formState.originalPrice || 0} onChange={(e) => setFormState({ ...formState, originalPrice: Number(e.target.value) || 0 })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="For sale pricing" />
                        </label>
                        <label className="flex items-center gap-2 text-sm text-foreground sm:col-span-2">
                          <input type="checkbox" checked={formState.inStock} onChange={(e) => setFormState({ ...formState, inStock: e.target.checked })} />
                          Available for purchase (in stock)
                        </label>
                        <div className="space-y-1 sm:col-span-2">
                          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <input type="checkbox" checked={Boolean(formState.isDraft)} onChange={(e) => setFormState({ ...formState, isDraft: e.target.checked })} />
                            Keep this product as a draft (hidden from customers)
                          </label>
                          <p className="text-xs text-text-muted">Use this if you still need to add its price or photo. You can publish it later from Edit.</p>
                        </div>
                      </div>
                    </section>

                    <section className="space-y-3 rounded-xl border border-border p-4">
                      <div>
                        <h4 className="font-medium text-brand-navy">3. Description and specifications</h4>
                        <p className="text-xs text-text-muted">Add helpful details shoppers can compare.</p>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Storage
                          <input value={formState.specs.Storage ?? ""} onChange={(e) => setFormState({ ...formState, specs: { ...formState.specs, Storage: e.target.value } })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="e.g. 256GB" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          RAM
                          <input value={formState.specs.RAM ?? ""} onChange={(e) => setFormState({ ...formState, specs: { ...formState.specs, RAM: e.target.value } })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="e.g. 8GB" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground sm:col-span-2">
                          Display
                          <input value={formState.specs.Display ?? ""} onChange={(e) => setFormState({ ...formState, specs: { ...formState.specs, Display: e.target.value } })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder='e.g. 6.1" OLED' />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground sm:col-span-2">
                          Product description
                          <textarea value={formState.description} onChange={(e) => setFormState({ ...formState, description: e.target.value })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="Write a short description for shoppers" rows={3} />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Badge (optional)
                          <input value={formState.badge ?? ""} onChange={(e) => setFormState({ ...formState, badge: e.target.value || undefined })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="e.g. New, Best Seller" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Rating (optional)
                          <input min="0" max="5" step="0.1" type="number" value={formState.rating} onChange={(e) => setFormState({ ...formState, rating: Number(e.target.value) })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Review count (optional)
                          <input min="0" type="number" value={formState.reviews} onChange={(e) => setFormState({ ...formState, reviews: Number(e.target.value) })} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" />
                        </label>
                      </div>
                    </section>

                    <section className="space-y-3 rounded-xl border border-border p-4">
                      <div>
                        <h4 className="font-medium text-brand-navy">4. Create storage and colour variants (optional)</h4>
                        <p className="text-xs text-text-muted">Enter comma-separated options. Each combination becomes an option under one product; shoppers choose storage and colour on its page. Set each option’s price, stock, and photo before publishing.</p>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Storage options
                          <input value={variantStorageInput} onChange={(event) => setVariantStorageInput(event.target.value)} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="64GB, 128GB, 256GB" />
                        </label>
                        <label className="space-y-1 text-sm font-medium text-foreground">
                          Colour options
                          <input value={variantColorInput} onChange={(event) => setVariantColorInput(event.target.value)} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm font-normal text-foreground" placeholder="Black, White, Blue" />
                        </label>
                      </div>
                    </section>
                  </div>

                  <aside className="h-fit space-y-3 rounded-xl border border-border bg-surface-light p-4">
                    <div>
                      <h4 className="font-medium text-brand-navy">5. Product photo</h4>
                      <p className="mt-1 text-xs text-text-muted">Square photos work best. WebP, JPEG, or PNG; up to 5 MB.</p>
                    </div>
                    <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-border bg-brand-white">
                      <ProductImage
                        product={{
                          ...formState,
                          image: productPhotoPreview || formState.images?.[0] || formState.image,
                          unitPhotoPath: productPhotoPreview || formState.unitPhotoPath,
                        }}
                        alt={`${formState.name || "Product"} photo preview`}
                        className="h-full w-full object-contain p-2"
                      />
                    </div>
                    {Array.isArray(formState.images) && formState.images.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {formState.images.map((image, index) => (
                          <div key={image} className="relative aspect-square overflow-hidden rounded-lg border border-border bg-brand-white">
                            <button
                              type="button"
                              aria-label={`Set image ${index + 1} as primary`}
                              className="h-full w-full"
                              onClick={() => {
                                const nextImages = [...formState.images || []];
                                const [primary] = nextImages.splice(index, 1);
                                nextImages.unshift(primary);
                                setFormState({ ...formState, images: nextImages, image: primary });
                              }}
                            >
                              <img src={image} alt="" className="h-full w-full object-contain p-1" />
                            </button>
                            {index === 0 && (
                              <span className="absolute left-1 top-1 rounded-full bg-brand-blue px-1.5 py-0.5 text-[10px] font-bold text-brand-white">Primary</span>
                            )}
                            <button
                              type="button"
                              aria-label={`Remove image ${index + 1}`}
                              className="absolute right-1 top-1 rounded-full bg-brand-navy/90 px-1.5 py-0.5 text-xs font-bold text-brand-white"
                              onClick={async () => {
                                const nextImages = (formState.images || []).filter((_, imageIndex) => imageIndex !== index);
                                setFormState({
                                  ...formState,
                                  images: nextImages,
                                  image: nextImages[0] || "/placeholder.svg",
                                  unitPhotoPath: isIPhone ? (nextImages[0] || null) : formState.unitPhotoPath,
                                });

                                const fileMatch = image.match(/^\/api\/product-images\/([a-f0-9-]{36}\.(?:webp|jpg|png))$/);
                                if (!fileMatch) return;
                                try {
                                  const response = await fetch(`/api/admin/product-images/${fileMatch[1]}`, {
                                    method: "DELETE",
                                    credentials: "same-origin",
                                  });
                                  if (!response.ok) {
                                    const result = await response.json().catch(() => ({}));
                                    throw new Error(result.error || "Could not delete the image");
                                  }
                                } catch (error) {
                                  toast.error(error instanceof Error ? error.message : "Could not delete the image");
                                }
                              }}
                            >×</button>
                            {formState.images && formState.images.length > 1 && (
                              <div className="absolute bottom-1 left-1 right-1 flex justify-between gap-1">
                                <button
                                  type="button"
                                  aria-label={`Move image ${index + 1} earlier`}
                                  disabled={index === 0}
                                  className="rounded bg-brand-white/95 px-2 text-xs font-bold text-brand-navy shadow disabled:opacity-30"
                                  onClick={() => {
                                    if (index === 0) return;
                                    const nextImages = [...formState.images || []];
                                    [nextImages[index - 1], nextImages[index]] = [nextImages[index], nextImages[index - 1]];
                                    setFormState({
                                      ...formState,
                                      images: nextImages,
                                      image: nextImages[0],
                                      unitPhotoPath: isIPhone ? nextImages[0] : formState.unitPhotoPath,
                                    });
                                  }}
                                >←</button>
                                <button
                                  type="button"
                                  aria-label={`Move image ${index + 1} later`}
                                  disabled={index === formState.images.length - 1}
                                  className="rounded bg-brand-white/95 px-2 text-xs font-bold text-brand-navy shadow disabled:opacity-30"
                                  onClick={() => {
                                    if (index === formState.images.length - 1) return;
                                    const nextImages = [...formState.images || []];
                                    [nextImages[index], nextImages[index + 1]] = [nextImages[index + 1], nextImages[index]];
                                    setFormState({
                                      ...formState,
                                      images: nextImages,
                                      image: nextImages[0],
                                      unitPhotoPath: isIPhone ? nextImages[0] : formState.unitPhotoPath,
                                    });
                                  }}
                                >→</button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-blue px-3 py-2 text-center text-sm font-medium text-brand-white transition-colors hover:bg-brand-blue/90">
                      <ImagePlus className="h-4 w-4" />
                      {productPhotoFiles.length > 0 || productPhotoFile ? "Choose different photos" : editingId ? "Upload or replace photos" : "Choose product photos"}
                      <input
                        type="file"
                        multiple
                        accept=".webp,.jpg,.jpeg,.png,image/webp,image/jpeg,image/png"
                        onChange={(event) => {
                          const files = Array.from(event.target.files || []);
                          if (files.length === 0) return;
                          setProductPhotoFiles(files);
                          setProductPhotoFile(files[0] || null);
                        }}
                        className="sr-only"
                      />
                    </label>
                    <p className="break-words text-xs text-text-muted" aria-live="polite">
                      {productPhotoFile ? `Selected: ${productPhotoFile.name}` : "No new photo selected. The current image will be kept."}
                    </p>
                    {isIPhone && (
                      <div className="rounded-lg bg-brand-white p-3 text-xs text-text-muted">
                        An uploaded photo takes priority. Otherwise, the selected iPhone model image is used.
                        {expectedModelKey ? (
                          <label className="mt-3 block space-y-1 font-medium text-foreground">
                            iPhone model
                            <Select
                              value={formState.modelKey || ""}
                              onValueChange={(value) => setFormState({ ...formState, modelKey: value || null })}
                            >
                              <SelectTrigger className="h-11 w-full rounded-lg border-border bg-muted text-sm">
                                <SelectValue placeholder="Choose matching model" />
                              </SelectTrigger>
                              <SelectContent position="popper" className="z-[80]">
                                {phoneModels.map((model) => (
                                  <SelectItem key={model.model_key} value={model.model_key}>{model.display_name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </label>
                        ) : (
                          <p className="mt-2">This model is not in the catalog; upload a photo to avoid the placeholder.</p>
                        )}
                      </div>
                    )}
                  </aside>
                </div>

                <div className="sticky bottom-0 z-20 -mx-4 flex flex-col-reverse gap-2 border-t border-border bg-card px-4 py-3 sm:static sm:mx-0 sm:flex-row sm:justify-end sm:bg-transparent sm:px-0">
                  <Button variant="outline" className="min-h-11 w-full border-border text-foreground sm:w-auto" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                  <Button disabled={saving} className="min-h-11 w-full bg-brand-red text-brand-white hover:bg-brand-red-dark sm:w-auto" onClick={handleSave}>{saving ? "Saving product..." : editingId ? "Save product changes" : "Add product to store"}</Button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-text-muted">Showing {filteredProducts.length} of {productList.length} products</p>
              <label className="relative block w-full sm:max-w-xs">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  placeholder="Search name, brand, or category"
                  aria-label="Search products"
                  className="w-full rounded-lg border border-border bg-brand-white py-2 pl-9 pr-3 text-sm text-foreground"
                />
              </label>
            </div>

            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Product</th>
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Category</th>
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Price</th>
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Stock</th>
                    <th className="text-right p-4 text-xs text-muted-foreground font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {productTableEntries.flatMap((entry) => {
                    if (entry.kind === "product") return [renderProductRow(entry.product)];
                    const expanded = expandedVariantGroups.has(entry.groupId);
                    const draftCount = entry.products.filter((product) => product.isDraft).length;
                    return [
                      <tr key={`group-${entry.groupId}`} className="border-b border-border bg-surface-light">
                        <td colSpan={5} className="p-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              aria-expanded={expanded}
                              aria-label={`${expanded ? "Collapse" : "Expand"} ${entry.label} variants`}
                              onClick={() => setExpandedVariantGroups((current) => {
                                const next = new Set(current);
                                if (next.has(entry.groupId)) next.delete(entry.groupId);
                                else next.add(entry.groupId);
                                return next;
                              })}
                              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold text-brand-navy hover:bg-brand-blue/10"
                            >
                              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                              {entry.label}
                            </button>
                            <span className="text-sm text-text-muted">{entry.brand}</span>
                            <span className="rounded-full bg-brand-blue/10 px-2 py-1 text-xs text-brand-blue">
                              {entry.products.length} variants
                            </span>
                            {draftCount > 0 && (
                              <span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-800">
                                {draftCount} drafts · hidden from customers
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>,
                      ...(expanded ? entry.products.map((product) => renderProductRow(product, true)) : []),
                    ];
                  })}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-sm text-text-muted">
                        {productSearch ? "No products match your search. Try another name, brand, or category." : "No products yet. Select “Add a product” to create your first listing."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="space-y-4 animate-fade-in">
            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
              <table className="w-full min-w-[840px]">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Order ID</th>
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Customer</th>
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Date</th>
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Total</th>
                    <th className="text-left p-4 text-xs text-muted-foreground font-medium">Status</th>
                    <th className="text-right p-4 text-xs text-muted-foreground font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.txRef} className="border-b border-border last:border-0 hover:bg-muted/20">
                      <td className="p-4 text-sm font-medium text-brand-blue">{o.txRef}</td>
                      <td className="p-4 text-sm text-foreground">{o.customer.name}<span className="block text-xs text-muted-foreground">{o.customer.email}</span></td>
                      <td className="p-4 text-sm text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 text-sm font-medium text-foreground">{formatCurrency(o.amount)}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[o.status]}`}>{o.status}</span>
                      </td>
                      <td className="p-4 text-right">
                        {o.status === "pending" && <Button size="sm" variant="outline" onClick={() => updateOrderStatus(o, "paid")}>Confirm payment</Button>}
                        {o.status === "paid" && <Button size="sm" variant="outline" onClick={() => updateOrderStatus(o, "refunded")}>Mark refunded</Button>}
                        {o.status === "pending" && <button className="ml-2 text-xs text-muted-foreground hover:text-destructive" onClick={() => updateOrderStatus(o, "cancelled")}>Cancel</button>}
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">No order requests recorded yet.</td></tr>}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}

        {tab === "content" && (
          <div className="space-y-6 animate-fade-in">
            <section className="glass-card p-5 space-y-4">
              <h2 className="font-display text-lg font-semibold text-foreground">Brand & contact details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="text-sm text-muted-foreground">Business name<input value={siteDraft.businessName} onChange={(event) => setSiteDraft({ ...siteDraft, businessName: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Business tagline<input value={siteDraft.businessTagline} onChange={(event) => setSiteDraft({ ...siteDraft, businessTagline: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Email<input value={siteDraft.email} onChange={(event) => setSiteDraft({ ...siteDraft, email: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">WhatsApp number<input value={siteDraft.whatsappNumber} onChange={(event) => setSiteDraft({ ...siteDraft, whatsappNumber: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" placeholder="2348104015339" /></label>
                <label className="text-sm text-muted-foreground md:col-span-2">Address<input value={siteDraft.address} onChange={(event) => setSiteDraft({ ...siteDraft, address: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
              </div>
            </section>

            <section className="glass-card p-5 space-y-4">
              <h2 className="font-display text-lg font-semibold text-foreground">Homepage</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="text-sm text-muted-foreground">Hero eyebrow<input value={siteDraft.heroEyebrow} onChange={(event) => setSiteDraft({ ...siteDraft, heroEyebrow: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Hero title<input value={siteDraft.heroTitle} onChange={(event) => setSiteDraft({ ...siteDraft, heroTitle: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Highlighted title<input value={siteDraft.heroHighlight} onChange={(event) => setSiteDraft({ ...siteDraft, heroHighlight: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Hero image URL<input value={siteDraft.heroImage} onChange={(event) => setSiteDraft({ ...siteDraft, heroImage: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" placeholder="Leave blank to use the default" /></label>
                <label className="text-sm text-muted-foreground md:col-span-2">Hero description<textarea value={siteDraft.heroDescription} onChange={(event) => setSiteDraft({ ...siteDraft, heroDescription: event.target.value })} rows={3} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Primary button<input value={siteDraft.primaryButton} onChange={(event) => setSiteDraft({ ...siteDraft, primaryButton: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Secondary button<input value={siteDraft.secondaryButton} onChange={(event) => setSiteDraft({ ...siteDraft, secondaryButton: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Flash sale heading<input value={siteDraft.flashSaleTitle} onChange={(event) => setSiteDraft({ ...siteDraft, flashSaleTitle: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Flash sale description<input value={siteDraft.flashSaleDescription} onChange={(event) => setSiteDraft({ ...siteDraft, flashSaleDescription: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Newsletter title<input value={siteDraft.newsletterTitle} onChange={(event) => setSiteDraft({ ...siteDraft, newsletterTitle: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Newsletter description<input value={siteDraft.newsletterDescription} onChange={(event) => setSiteDraft({ ...siteDraft, newsletterDescription: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Newsletter placeholder<input value={siteDraft.newsletterPlaceholder} onChange={(event) => setSiteDraft({ ...siteDraft, newsletterPlaceholder: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Newsletter button<input value={siteDraft.newsletterButton} onChange={(event) => setSiteDraft({ ...siteDraft, newsletterButton: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Site title<input value={siteDraft.siteTitle} onChange={(event) => setSiteDraft({ ...siteDraft, siteTitle: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground md:col-span-2">Meta description<textarea value={siteDraft.metaDescription} onChange={(event) => setSiteDraft({ ...siteDraft, metaDescription: event.target.value })} rows={2} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
              </div>
            </section>

            <section className="glass-card p-5 space-y-4">
              <h2 className="font-display text-lg font-semibold text-foreground">About page</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="text-sm text-muted-foreground">About title<input value={siteDraft.aboutTitle} onChange={(event) => setSiteDraft({ ...siteDraft, aboutTitle: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">About image URL<input value={siteDraft.aboutImage} onChange={(event) => setSiteDraft({ ...siteDraft, aboutImage: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" placeholder="Leave blank to use the default" /></label>
                <label className="text-sm text-muted-foreground md:col-span-2">About intro<textarea value={siteDraft.aboutIntro} onChange={(event) => setSiteDraft({ ...siteDraft, aboutIntro: event.target.value })} rows={3} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground md:col-span-2">About description<textarea value={siteDraft.aboutDescription} onChange={(event) => setSiteDraft({ ...siteDraft, aboutDescription: event.target.value })} rows={3} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">About image caption<input value={siteDraft.aboutImageCaption} onChange={(event) => setSiteDraft({ ...siteDraft, aboutImageCaption: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground">Values heading<input value={siteDraft.aboutValuesHeading} onChange={(event) => setSiteDraft({ ...siteDraft, aboutValuesHeading: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                <label className="text-sm text-muted-foreground md:col-span-2">Values subheading<input value={siteDraft.aboutValuesSubheading} onChange={(event) => setSiteDraft({ ...siteDraft, aboutValuesSubheading: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
              </div>
            </section>

            <section className="glass-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-3"><h2 className="font-display text-lg font-semibold text-foreground">Journal articles</h2><Button size="sm" onClick={addBlogPost}><Plus className="mr-1 h-4 w-4" />Add article</Button></div>
              <div className="flex flex-wrap gap-2">
                {siteDraft.blogPosts.map((post) => <button type="button" key={post.id} onClick={() => { setSelectedPostId(post.id); setBlogDraft(post); }} className={`rounded-md border px-3 py-2 text-sm ${selectedPostId === post.id ? "border-brand-blue text-brand-blue" : "border-border text-text-muted"}`}>{post.title || "Untitled article"}</button>)}
              </div>
              {blogDraft && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="text-sm text-muted-foreground">Title<input value={blogDraft.title} onChange={(event) => setBlogDraft({ ...blogDraft, title: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                  <label className="text-sm text-muted-foreground">Category<input value={blogDraft.category} onChange={(event) => setBlogDraft({ ...blogDraft, category: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                  <label className="text-sm text-muted-foreground">Image URL<input value={blogDraft.image} onChange={(event) => setBlogDraft({ ...blogDraft, image: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                  <label className="text-sm text-muted-foreground">Reading time<input value={blogDraft.readTime} onChange={(event) => setBlogDraft({ ...blogDraft, readTime: event.target.value })} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                  <label className="text-sm text-muted-foreground md:col-span-2">Excerpt<textarea value={blogDraft.excerpt} onChange={(event) => setBlogDraft({ ...blogDraft, excerpt: event.target.value })} rows={2} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                  <label className="text-sm text-muted-foreground md:col-span-2">Article paragraphs (one paragraph per line)<textarea value={blogDraft.content.join("\n\n")} onChange={(event) => setBlogDraft({ ...blogDraft, content: event.target.value.split(/\n\s*\n/) })} rows={7} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                  <label className="text-sm text-muted-foreground md:col-span-2">Takeaway<textarea value={blogDraft.takeaway} onChange={(event) => setBlogDraft({ ...blogDraft, takeaway: event.target.value })} rows={2} className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-foreground" /></label>
                  <div className="md:col-span-2"><Button variant="outline" className="border-destructive text-destructive" onClick={() => { setSiteDraft({ ...siteDraft, blogPosts: siteDraft.blogPosts.filter((post) => post.id !== blogDraft.id) }); setBlogDraft(null); setSelectedPostId(""); }}><Trash2 className="mr-2 h-4 w-4" />Delete article</Button></div>
                </div>
              )}
            </section>
            <div className="flex justify-end"><Button disabled={saving} onClick={saveContent} className="bg-brand-red text-brand-white hover:bg-brand-red-dark">{saving ? "Saving..." : "Save site content"}</Button></div>
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminDashboard;
