import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { getCatalogCategories } from "@/data/products";
import { formatPhoneDisplay } from "@/data/siteContent";
import { useSiteData } from "@/contexts/SiteDataContext";

const Footer = () => {
  const { products, siteContent } = useSiteData();
  const categories = getCatalogCategories(products);
  const whatsappNumber = siteContent.whatsappNumber.replace(/\D/g, "");
  const sitePhoneDisplay = formatPhoneDisplay(siteContent.whatsappNumber);
  const sitePhoneNumber = `+${whatsappNumber}`;

  return (
    <footer className="mt-20 border-t border-brand-navy bg-brand-navy text-brand-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
          <div className="space-y-4">
            <Link to="/" aria-label={`${siteContent.businessName} home`} className="inline-flex rounded-md bg-brand-white p-2 focus-visible:outline-brand-blue">
              <img src="/logo-square.png" alt="Johnson Gadgets and Accessories" className="h-16 w-16 shrink-0 object-contain" />
              <span className="flex min-w-0 flex-col justify-center pr-2 leading-none">
                <span className="font-display text-sm font-bold uppercase text-brand-red sm:text-base">{siteContent.businessName.split(" ").slice(0, 2).join(" ").toUpperCase()}</span>
                <span className="mt-1 font-accent text-[9px] font-semibold uppercase text-brand-red">{siteContent.businessName.split(" ").slice(2).join(" ").toUpperCase()}</span>
              </span>
            </Link>
            <p className="max-w-xs font-accent text-sm italic leading-6 text-brand-blue-light">{siteContent.businessTagline}</p>
          </div>
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-brand-white">Shop</h4>
            <Link to="/shop" className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">All products</Link>
            {categories.map((category) => (
              <Link key={category.name} to={`/shop?category=${category.name}`} className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">{category.name}</Link>
            ))}
          </div>
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-brand-white">Customer Care</h4>
            <Link to="/cart" className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">Shopping cart</Link>
            <Link to="/wishlist" className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">Wishlist</Link>
            <Link to="/compare" className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">Compare products</Link>
            <Link to="/contact" className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">Contact us</Link>
            <Link to="/about" className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">About us</Link>
            <Link to="/blog" className="block text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light">Buying guides &amp; articles</Link>
          </div>
          <div className="space-y-3">
            <h4 className="font-display font-semibold text-brand-white">Get in touch</h4>
            <a href={`mailto:${siteContent.email}`} className="flex min-w-0 items-start gap-2 break-all text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light"><Mail className="mt-0.5 h-4 w-4 shrink-0" /> {siteContent.email}</a>
            <a href={`tel:${sitePhoneNumber}`} className="flex items-center gap-2 text-sm text-brand-white/75 transition-colors hover:text-brand-blue-light"><Phone className="h-4 w-4" /> {sitePhoneDisplay}</a>
            <div className="flex items-center gap-2 text-sm text-brand-white/75"><MapPin className="h-4 w-4" /> {siteContent.address}</div>
            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" aria-label={`Chat with ${siteContent.businessName} on WhatsApp`} className="inline-flex items-center gap-2 rounded-md bg-brand-blue px-3 py-2 text-sm font-semibold text-brand-white transition-colors hover:bg-brand-blue-light hover:text-brand-navy">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
        </div>
        <div className="mt-8 border-t border-brand-white/15 pt-8 text-center text-sm text-brand-white/60">
          © 2026 {siteContent.businessName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
