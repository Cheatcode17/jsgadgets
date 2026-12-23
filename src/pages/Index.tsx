import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BatteryCharging, Gamepad2, Headphones, Laptop, Package, Shield, Smartphone, Star, Sun, TabletSmartphone, Truck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import CountdownTimer from "@/components/CountdownTimer";
import ScrollReveal from "@/components/ScrollReveal";
import { getCatalogCategories, testimonials } from "@/data/products";
import { useSiteData } from "@/contexts/SiteDataContext";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "@/lib/currency";
import { toast } from "sonner";
import defaultHeroBg from "@/assets/hero-bg.jpg";
import ProductImage from "@/components/ProductImage";

const flashSaleEnd = new Date(Date.now() + 3 * 86400000);

const categoryIcons = {
  Phones: Smartphone,
  Laptops: Laptop,
  Smartwatches: TabletSmartphone,
  Accessories: Package,
  Gaming: Gamepad2,
  Audio: Headphones,
  Solar: Sun,
};

const solarProductTypes = [
  { name: "Solar panels", icon: Sun, description: "Ask about panel options for your home or business." },
  { name: "Solar inverters", icon: Zap, description: "Discuss inverter options and backup power needs." },
  { name: "Battery storage", icon: BatteryCharging, description: "Ask about batteries and energy storage solutions." },
];

const Index = () => {
  const { products, siteContent } = useSiteData();
  const [email, setEmail] = useState("");
  const heroBg = siteContent.heroImage || defaultHeroBg;
  const featured = products.filter((p) => p.badge).slice(0, 4);
  const deals = products.filter((p) => p.originalPrice);
  const solarProducts = products.filter((product) => product.category.toLowerCase() === "solar");
  const categoryTiles = getCatalogCategories(products);

  const handleNewsletterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    const savedEmails = JSON.parse(window.localStorage.getItem("jg-newsletter-subscribers") || "[]");
    if (!savedEmails.includes(normalizedEmail)) {
      savedEmails.push(normalizedEmail);
      window.localStorage.setItem("jg-newsletter-subscribers", JSON.stringify(savedEmails));
    }

    setEmail("");
    toast.success("Thanks for subscribing!");
  };

  return (
    <div className="min-h-screen">
      <section className="brand-hero relative isolate flex min-h-[620px] items-center overflow-hidden md:min-h-[680px]">
        <div className="absolute inset-0 md:left-[34%]">
          <img src={heroBg} alt="Premium smartphone and smartwatch" className="h-full w-full object-cover object-center opacity-35 md:opacity-100" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/75 to-brand-navy/10 md:from-brand-navy md:via-brand-navy/70 md:to-brand-navy/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/55 via-transparent to-brand-blue/10" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-1/4 hidden h-80 w-80 rounded-full border border-brand-white/20 shadow-[0_0_90px_var(--brand-blue-light)] md:block" />
        <div className="container relative z-10 mx-auto px-4 pb-16 pt-28 md:py-24">
          <div className="max-w-2xl space-y-6 md:max-w-[54%]">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-blue-light/40 bg-brand-white/10 px-4 py-2 font-accent text-sm text-brand-white backdrop-blur-sm animate-fade-in">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-blue-light" />
              {siteContent.heroEyebrow}
            </span>
            <h1 className="text-balance font-display text-5xl font-bold leading-[1.02] tracking-tight text-brand-white sm:text-6xl md:text-7xl animate-fade-in" style={{ animationDelay: "0.1s" }}>
              {siteContent.heroTitle}<br /><span className="text-brand-blue-light">{siteContent.heroHighlight}</span>
            </h1>
            <p className="max-w-lg text-base leading-7 text-brand-white/80 sm:text-lg animate-fade-in" style={{ animationDelay: "0.2s" }}>
              {siteContent.heroDescription}
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <Button asChild size="lg" className="bg-brand-red px-7 text-brand-white shadow-lg shadow-brand-red/20 hover:bg-brand-red-dark">
                <Link to="/shop">{siteContent.primaryButton} <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-brand-white/25 bg-brand-white/10 text-brand-white backdrop-blur-sm hover:border-brand-white hover:bg-brand-white hover:text-brand-navy">
                <Link to="/shop?deals=true">{siteContent.secondaryButton}</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 right-[7%] z-10 hidden rounded-2xl border border-brand-white/20 bg-brand-navy/65 px-5 py-4 text-brand-white shadow-xl backdrop-blur-md lg:block">
          <p className="font-display text-sm font-semibold">Your next favourite,</p>
          <p className="mt-1 font-accent text-sm text-brand-blue-light">just a click away.</p>
        </div>
      </section>

      <section className="border-b border-border bg-brand-white">
        <div className="container mx-auto grid grid-cols-1 divide-y divide-border px-4 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            { icon: Truck, title: "Free Shipping", desc: `On orders over ${formatCurrency(FREE_SHIPPING_THRESHOLD)}` },
            { icon: Shield, title: "2-Year Warranty", desc: "Full coverage on eligible products" },
            { icon: Headphones, title: "24/7 Support", desc: "Expert help when you need it" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4 py-5 md:justify-center md:px-6 md:py-6">
              <div className="rounded-xl bg-brand-blue/10 p-3"><Icon className="h-5 w-5 text-brand-blue" /></div>
              <div>
                <p className="font-display text-sm font-semibold text-foreground">{title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ScrollReveal>
        <section className="border-y border-border bg-surface-light py-12 md:py-16" aria-labelledby="solar-products-heading">
          <div className="container mx-auto px-4">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 font-accent text-sm font-semibold text-brand-blue"><Sun className="h-4 w-4" /> Solar &amp; backup power</span>
                <h2 id="solar-products-heading" className="mt-2 font-display text-3xl font-bold text-brand-navy">Power your space</h2>
                <p className="mt-3 text-text-muted">Panels, inverters and battery storage. Ask our Lagos team about current options and availability.</p>
              </div>
              <Link to="/shop?category=Solar" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline">Shop solar products <ArrowRight className="h-4 w-4" /></Link>
            </div>

            {solarProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {solarProducts.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {solarProductTypes.map(({ name, icon: Icon, description }) => (
                  <Link key={name} to={`/contact?interest=${encodeURIComponent(name)}`} className="group flex min-h-44 flex-col items-start rounded-2xl border border-border bg-brand-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-blue/40 hover:shadow-lg sm:p-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue"><Icon className="h-5 w-5" /></span>
                    <span className="mt-4 font-display text-lg font-semibold text-brand-navy group-hover:text-brand-blue">{name}</span>
                    <span className="mt-2 text-sm leading-6 text-text-muted">{description}</span>
                    <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-brand-red">Ask about this <ArrowRight className="h-4 w-4" /></span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="mb-8 flex flex-col gap-2">
            <span className="font-accent text-sm font-semibold text-brand-red">Find your fit</span>
            <h2 className="font-display text-3xl font-bold text-brand-navy">Shop by category</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {categoryTiles.length === 0 ? (
              <p className="col-span-full rounded-xl border border-dashed border-border bg-surface-light p-6 text-center text-sm text-text-muted">
                Product categories will appear here as products are added to the store.
              </p>
            ) : categoryTiles.map((cat) => {
              const Icon = categoryIcons[cat.name as keyof typeof categoryIcons] ?? Package;

              return (
                <Link
                  key={cat.name}
                  to={`/shop?category=${cat.name}`}
                  className="group rounded-2xl border border-border bg-brand-white p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue/40 hover:shadow-lg hover:shadow-brand-blue/10 sm:p-6"
                >
                  <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-light text-brand-blue transition-colors group-hover:bg-brand-blue group-hover:text-brand-white">
                    <Icon className="h-6 w-6 transition-transform group-hover:scale-110" />
                  </span>
                  <p className="font-display text-sm font-semibold text-brand-navy">{cat.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{cat.count} {cat.count === 1 ? "item" : "items"}</p>
                </Link>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="font-accent text-sm font-semibold text-brand-red">Handpicked for you</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-brand-navy">Featured products</h2>
            </div>
            <Link to="/shop" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-blue hover:underline">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {featured.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-surface-light px-6 py-12 text-center">
              <p className="font-display text-lg font-semibold text-brand-navy">New picks are on the way</p>
              <p className="mt-2 text-sm text-text-muted">Browse the full collection to find your next favourite.</p>
              <Link to="/shop" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline">Explore the shop <ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
        </section>
      </ScrollReveal>

      {deals.length > 0 && <ScrollReveal>
        <section className="container mx-auto px-4 py-16">
          <div className="rounded-3xl border border-brand-blue/15 bg-gradient-to-br from-surface-light via-brand-white to-brand-blue/5 p-6 md:p-10">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
              <div>
                <span className="inline-flex rounded-full bg-brand-red/10 px-3 py-1 font-accent text-sm font-semibold text-brand-red">Flash sale</span>
                <h2 className="mt-2 font-display text-3xl font-bold text-brand-navy">{siteContent.flashSaleTitle}</h2>
                <p className="text-muted-foreground mt-1">{siteContent.flashSaleDescription}</p>
              </div>
              <CountdownTimer targetDate={flashSaleEnd} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {deals.map((p) => (
                <Link key={p.id} to={`/product/${p.id}`} className="group flex items-center gap-4 rounded-xl border border-border bg-brand-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:shadow-md">
                  <ProductImage product={p} className="aspect-square h-20 w-20 rounded-lg object-contain transition-transform group-hover:scale-105" />
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-foreground text-sm truncate">{p.name}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="font-bold text-brand-red">{formatCurrency(p.price)}</span>
                      <span className="text-xs text-muted-foreground line-through">{formatCurrency(p.originalPrice!)}</span>
                      <span className="rounded-full bg-brand-red/10 px-2 py-0.5 text-xs font-semibold text-brand-red">
                        -{Math.round((1 - p.price / p.originalPrice!) * 100)}%
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>}

      <ScrollReveal>
        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="mb-8 text-center">
            <span className="font-accent text-sm font-semibold text-brand-red">Real experiences</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-brand-navy">What our customers say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="space-y-4 rounded-2xl border border-border bg-brand-white p-6 transition-shadow hover:shadow-lg hover:shadow-brand-navy/5">
                <div className="flex gap-1">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-brand-red text-brand-red" />)}</div>
                <p className="text-muted-foreground text-sm">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue text-xs font-bold text-brand-white">{t.avatar}</div>
                  <span className="font-semibold text-sm text-foreground">{t.name}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section className="container mx-auto px-4 py-16">
          <div className="relative isolate overflow-hidden rounded-3xl bg-brand-navy p-8 text-center text-brand-white md:p-12">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full border-[32px] border-brand-blue-light/10" />
            <span className="font-accent text-sm font-semibold text-brand-blue-light">The Johnson edit</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-brand-white">{siteContent.newsletterTitle}</h2>
            <p className="mt-2 mb-6 text-brand-white/75">{siteContent.newsletterDescription}</p>
            <form className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row" onSubmit={handleNewsletterSubmit}>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={siteContent.newsletterPlaceholder}
                className="min-w-0 flex-1 rounded-lg border border-brand-white/30 bg-brand-white px-4 py-2.5 text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue-light"
                aria-label="Email address"
              />
              <Button type="submit" className="bg-brand-red text-brand-white hover:bg-brand-red-dark">{siteContent.newsletterButton}</Button>
            </form>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};

export default Index;
