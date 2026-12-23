export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  readTime: string;
  category: string;
  content: string[];
  takeaway: string;
}

export interface SiteContent {
  businessName: string;
  businessTagline: string;
  email: string;
  whatsappNumber: string;
  address: string;
  heroEyebrow: string;
  heroTitle: string;
  heroHighlight: string;
  heroDescription: string;
  heroImage: string;
  primaryButton: string;
  secondaryButton: string;
  flashSaleTitle: string;
  flashSaleDescription: string;
  newsletterTitle: string;
  newsletterDescription: string;
  newsletterPlaceholder: string;
  newsletterButton: string;
  siteTitle: string;
  metaDescription: string;
  aboutTitle: string;
  aboutIntro: string;
  aboutDescription: string;
  aboutImage: string;
  aboutImageCaption: string;
  aboutValuesHeading: string;
  aboutValuesSubheading: string;
  blogPosts: BlogPost[];
}

export const formatPhoneDisplay = (phone: string) => {
  const digits = phone.replace(/\D/g, "");

  if (digits.length === 13 && digits.startsWith("234")) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }

  return phone.trim() || "+234 810 401 5339";
};

export const defaultSiteContent: SiteContent = {
  businessName: "Johnson Gadgets and Accessories",
  businessTagline: "Phones, gadgets and accessories for everyday life in Lagos.",
  email: "Johnsongadgetsandaccessories@gmail.com",
  whatsappNumber: "2348104015339",
  address: "Lagos, Nigeria",
  heroEyebrow: "New Arrivals 2026",
  heroTitle: "Next-Gen Phones &",
  heroHighlight: "Smart Gadgets",
  heroDescription: "Discover premium phones, laptops, audio gear, and everyday tech at sharp prices, with fast delivery from Johnson Gadgets.",
  heroImage: "",
  primaryButton: "Shop Now",
  secondaryButton: "Explore Deals",
  flashSaleTitle: "Limited Time Offers",
  flashSaleDescription: "Grab these deals before they're gone.",
  newsletterTitle: "Stay in the Loop",
  newsletterDescription: "Get exclusive deals and new product alerts straight to your inbox.",
  newsletterPlaceholder: "Enter your email",
  newsletterButton: "Subscribe",
  siteTitle: "Johnson Gadgets and Accessories",
  metaDescription: "Shop phones, gadgets, and accessories from Johnson Gadgets and Accessories in Lagos, Nigeria.",
  aboutTitle: "About Johnson Gadgets",
  aboutIntro: "We make it easier to find the technology that fits your day, from phones and laptops to audio, gaming, and useful everyday gear.",
  aboutDescription: "Browse product details at your own pace, then contact our Lagos team to check availability, delivery, and the next steps for your order.",
  aboutImage: "",
  aboutImageCaption: "Technology for everyday life",
  aboutValuesHeading: "A better way to choose your next gadget",
  aboutValuesSubheading: "What matters to us",
  blogPosts: [],
};