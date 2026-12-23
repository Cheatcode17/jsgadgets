import { ArrowRight, BadgeCheck, Headphones, MapPin, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";
import { Button } from "@/components/ui/button";
import { useSiteData } from "@/contexts/SiteDataContext";
import heroImage from "@/assets/hero-bg.jpg";

const values = [
  { icon: BadgeCheck, title: "A considered selection", description: "Phones, laptops, audio, gaming, and everyday accessories in one place." },
  { icon: Headphones, title: "Helpful support", description: "Get in touch with the team when you need help choosing or placing an order." },
  { icon: ShieldCheck, title: "Clear product details", description: "Compare prices, specifications, availability, and product descriptions before you buy." },
  { icon: Truck, title: "Delivery coordination", description: "Delivery options and fees are confirmed with you before an order is finalized." },
];

const About = () => {
  const { siteContent } = useSiteData();
  const aboutImage = siteContent.aboutImage || heroImage;

  return (
    <main className="min-h-screen pt-20">
      <section className="bg-surface-light">
        <div className="container mx-auto px-4 py-10 md:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr]">
            <ScrollReveal>
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 font-accent text-sm font-semibold text-brand-blue"><MapPin className="h-4 w-4" /> {siteContent.address}</div>
                <h1 className="font-display text-4xl font-bold leading-tight text-brand-navy md:text-5xl">{siteContent.aboutTitle}</h1>
                <p className="mt-6 text-lg leading-8 text-text-muted">{siteContent.aboutIntro}</p>
                <p className="mt-4 leading-7 text-text-muted">{siteContent.aboutDescription}</p>
                <Button asChild className="mt-7 bg-brand-red text-brand-white hover:bg-brand-red-dark">
                  <Link to="/shop">Explore the shop <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={120}>
              <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-border bg-brand-navy shadow-lg md:min-h-[430px]">
                <img src={aboutImage} alt="Selection of modern phones and gadgets" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/85 via-brand-navy/10 to-brand-blue/10" />
                <p className="absolute bottom-5 left-5 font-accent text-xl font-semibold text-brand-white">{siteContent.aboutImageCaption}</p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-brand-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <ScrollReveal>
            <div className="mb-8 max-w-2xl">
              <p className="font-accent text-sm font-semibold text-brand-red">{siteContent.aboutValuesSubheading}</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-brand-navy">{siteContent.aboutValuesHeading}</h2>
            </div>
          </ScrollReveal>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, description }, index) => (
              <ScrollReveal key={title} delay={index * 70}>
                <div className="border-t border-border pt-5">
                  <Icon className="h-5 w-5 text-brand-blue" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-brand-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-text-muted">{description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default About;