import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteData } from "@/contexts/SiteDataContext";
import { formatPhoneDisplay } from "@/data/siteContent";

const Contact = () => {
  const { siteContent } = useSiteData();
  const [searchParams] = useSearchParams();
  const interest = searchParams.get("interest");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(() => interest ? `I'm interested in ${interest}. Please share current availability and pricing.` : "");
  const whatsappNumber = siteContent.whatsappNumber.replace(/\D/g, "");
  const sitePhoneDisplay = formatPhoneDisplay(siteContent.whatsappNumber);
  const sitePhoneNumber = `+${whatsappNumber}`;

  const sendWhatsAppMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = `Hello ${siteContent.businessName}, my name is ${name}.\nEmail: ${email}\n\n${message}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="min-h-screen pt-20">
      <div className="container mx-auto px-4 py-10 md:py-14">
        <div className="mb-10 max-w-2xl">
          <p className="font-accent text-sm font-semibold text-brand-red">We’re here to help</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-brand-navy md:text-5xl">Contact us</h1>
          <p className="mt-4 text-text-muted">Ask about a product, availability, delivery, or an order. Choose a contact method or send a message through WhatsApp.</p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <section aria-label="Contact details" className="space-y-7">
            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="flex items-start gap-4 border-b border-border pb-6 text-brand-navy transition-colors hover:text-brand-blue">
              <MessageCircle className="mt-1 h-5 w-5 shrink-0 text-brand-blue" />
              <span><span className="block font-semibold">WhatsApp</span><span className="mt-1 block text-sm text-text-muted">Message us at {sitePhoneDisplay}</span></span>
            </a>
            <a href={`tel:${sitePhoneNumber}`} className="flex items-start gap-4 border-b border-border pb-6 text-brand-navy transition-colors hover:text-brand-blue">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-brand-blue" />
              <span><span className="block font-semibold">Call us</span><span className="mt-1 block text-sm text-text-muted">{sitePhoneDisplay}</span></span>
            </a>
            <a href={`mailto:${siteContent.email}`} className="flex items-start gap-4 border-b border-border pb-6 text-brand-navy transition-colors hover:text-brand-blue">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-brand-blue" />
              <span><span className="block font-semibold">Email</span><span className="mt-1 block break-all text-sm text-text-muted">{siteContent.email}</span></span>
            </a>
            <div className="flex items-start gap-4 text-brand-navy">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand-blue" />
              <span><span className="block font-semibold">Location</span><span className="mt-1 block text-sm text-text-muted">{siteContent.address}</span></span>
            </div>
          </section>

          <section className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <h2 className="font-display text-2xl font-bold text-brand-navy">Send us a message</h2>
            <p className="mt-2 text-sm text-text-muted">Submitting opens a WhatsApp conversation with your message ready to send.</p>
            <form onSubmit={sendWhatsAppMessage} className="mt-6 space-y-4">
              <label className="block text-sm text-text-muted">Your name
                <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 w-full rounded-md border border-border bg-brand-white px-3 py-2.5 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue" autoComplete="name" />
              </label>
              <label className="block text-sm text-text-muted">Email address
                <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-md border border-border bg-brand-white px-3 py-2.5 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue" autoComplete="email" />
              </label>
              <label className="block text-sm text-text-muted">Message
                <textarea required value={message} onChange={(event) => setMessage(event.target.value)} rows={5} className="mt-1.5 w-full resize-y rounded-md border border-border bg-brand-white px-3 py-2.5 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue" />
              </label>
              <Button type="submit" className="bg-brand-red text-brand-white hover:bg-brand-red-dark"><Send className="mr-2 h-4 w-4" />Continue to WhatsApp</Button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Contact;