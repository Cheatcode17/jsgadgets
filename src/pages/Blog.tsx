import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Clock, Sparkles } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import { useSiteData } from "@/contexts/SiteDataContext";
import type { BlogPost } from "@/data/siteContent";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const starterBlogPosts: BlogPost[] = [
  {
    id: "iphone-16-pro-max-camera-guide",
    title: "iPhone 16 Pro Max: Is It Still a Great Camera Phone?",
    excerpt: "A practical look at the 48MP camera system, large display, and A18 Pro chip—and who will get the most out of them.",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=900&h=600&fit=crop",
    date: "October 26, 2026",
    readTime: "5 min read",
    category: "Phones",
    content: [
      "The iPhone 16 Pro Max remains a strong choice for people who want a large-screen iPhone and a capable camera in one device. Its 6.9-inch Super Retina XDR display gives photos and videos room to shine, while the A18 Pro chip is built for demanding apps and creative work.",
      "The 48MP camera system is especially useful for people who regularly take photos, record video, or want more flexibility when editing. The 256GB configuration in our current catalog is a practical starting point for everyday use, though people who keep lots of large video files may want to plan their storage carefully.",
      "It is not automatically the right pick for everyone: its large size and premium price make it best suited to shoppers who will use the screen, camera, and performance regularly. If you prefer a smaller phone or mostly use messaging and browsing, a less expensive model may be a better fit.",
    ],
    takeaway: "Best for iPhone users who prioritize a large display, camera flexibility, and high performance.",
  },
  {
    id: "galaxy-s24-ultra-work-play",
    title: "Galaxy S24 Ultra: One Phone for Work and Play",
    excerpt: "The built-in S Pen, 6.8-inch display, and 512GB storage make this Samsung flagship a versatile everyday tool.",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=900&h=600&fit=crop",
    date: "October 24, 2026",
    readTime: "4 min read",
    category: "Phones",
    content: [
      "The Galaxy S24 Ultra stands out for shoppers who want more than a standard phone screen. Its built-in S Pen can be handy for handwritten notes, marking up documents, or sketching quick ideas without carrying a separate accessory.",
      "A 6.8-inch Dynamic AMOLED display gives plenty of space for reading, video, and split-screen tasks. The 512GB storage and 12GB of RAM in our listed configuration are suited to people who keep a large library of apps, photos, and files on their phone.",
      "Before choosing it, consider the size and the Android experience you prefer. It is a feature-rich flagship, but the best phone is still the one that fits how you work, what you already use, and how comfortable it feels in your hand.",
    ],
    takeaway: "A compelling fit for Android shoppers who will use the S Pen, large display, and generous storage.",
  },
  {
    id: "macbook-pro-m4-max-creative-workflows",
    title: "MacBook Pro with M4 Max: Who Needs This Much Power?",
    excerpt: "36GB of memory, a 1TB SSD, and a 16.2-inch display make this a serious laptop for demanding workflows.",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&h=600&fit=crop",
    date: "October 22, 2026",
    readTime: "6 min read",
    category: "Laptops",
    content: [
      "A high-performance laptop makes sense when your work regularly pushes a computer hard. The MacBook Pro configuration in our catalog pairs the M4 Max chip with 36GB of memory and a 1TB SSD, aimed at demanding creative and professional workloads.",
      "The 16.2-inch Liquid Retina XDR display offers a generous canvas for editing timelines, large documents, and multitasking. Apple rates the battery for up to 22 hours, though actual battery life varies with settings and the work being done.",
      "For email, browsing, and light office tasks, this level of performance may be more than you need. Compare your everyday workload and software requirements before paying for a top-tier configuration; a more modest laptop can be a smarter value if you do not need the extra headroom.",
    ],
    takeaway: "Choose it for sustained creative or professional workloads; everyday users can likely spend less.",
  },
  {
    id: "ps5-pro-4k-gaming",
    title: "PS5 Pro and 4K Gaming: What to Check Before You Upgrade",
    excerpt: "A console upgrade is most worthwhile when your display, favorite games, and available storage can take advantage of it.",
    image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=900&h=600&fit=crop",
    date: "October 20, 2026",
    readTime: "4 min read",
    category: "Gaming",
    content: [
      "The PS5 Pro is designed for players looking for a more capable PlayStation experience, with a 2TB SSD listed in our product details. Extra internal space can be useful if you keep several large games installed at once.",
      "Before upgrading, check the games you actually play and the display you use. The benefit of enhanced graphics depends on game support and your screen; a 4K-capable television or monitor helps you appreciate visual improvements.",
      "Also consider your current console and budget. If your existing system meets your needs, there is no need to upgrade just because a newer option exists. If you are building a setup from scratch, leave room in your budget for a good display, headset, and extra controller.",
    ],
    takeaway: "The upgrade makes the most sense for players with a compatible 4K display and a real need for more performance or storage.",
  },
  {
    id: "sony-xm5-noise-cancelling-headphones",
    title: "Sony WH-1000XM5: A Quieter Commute, a Better Focus Routine",
    excerpt: "What to consider when choosing over-ear noise cancellation headphones for travel, work, and everyday listening.",
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=900&h=600&fit=crop",
    date: "October 18, 2026",
    readTime: "4 min read",
    category: "Audio",
    content: [
      "Over-ear headphones can make a noticeable difference on busy commutes, in shared offices, and during focused listening. The Sony WH-1000XM5 is listed with active noise cancellation and up to 30 hours of battery life, making it a practical travel companion on paper.",
      "Comfort is personal, so fit should be part of your decision. Think about how many hours you wear headphones at a time, whether you need a compact folding design, and whether you prefer over-ear headphones to small earbuds.",
      "Noise cancellation is useful for reducing steady background sounds, but it does not make every environment silent. For safety, stay aware of traffic and announcements when you are outside or in transit.",
    ],
    takeaway: "A strong style of headphone for frequent travelers and listeners who value over-ear comfort and noise reduction.",
  },
  {
    id: "apple-watch-ultra-2-outdoors",
    title: "Apple Watch Ultra 2: Built for the Outdoors, Useful Every Day",
    excerpt: "The rugged 49mm design and longer battery rating suit active routines—but make sure the size works for you.",
    image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=900&h=600&fit=crop",
    date: "October 16, 2026",
    readTime: "4 min read",
    category: "Wearables",
    content: [
      "The Apple Watch Ultra 2 is aimed at people who want a rugged smartwatch for training, travel, and outdoor activities. Our listed specifications include a 49mm always-on display, a 36-hour battery rating, and water resistance rated to 100 meters.",
      "A watch is something you wear all day, so comfort and fit matter just as much as its feature list. The 49mm case is larger than many everyday watches; try it on if possible, especially if you have a smaller wrist.",
      "Battery life depends on use, settings, and features such as GPS workouts. If you mainly want notifications and basic activity tracking, a smaller smartwatch may suit you better and cost less.",
    ],
    takeaway: "Consider it if you have an active lifestyle and specifically want a more rugged, larger Apple Watch.",
  },
  {
    id: "airpods-pro-2-everyday-audio",
    title: "AirPods Pro 2: Small Earbuds for a Lot of Listening",
    excerpt: "Adaptive audio, active noise cancellation, and a pocketable case make these earbuds easy to take everywhere.",
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=900&h=600&fit=crop",
    date: "October 14, 2026",
    readTime: "3 min read",
    category: "Audio",
    content: [
      "Compact earbuds are convenient for calls, commutes, and listening on the move. AirPods Pro 2 combine an in-ear design with adaptive audio and active noise cancellation, plus a charging case that extends listening time beyond the earbuds alone.",
      "The most important question is fit: a secure, comfortable seal helps both comfort and sound. Try the included tip sizes and take breaks during long listening sessions. Battery estimates vary with volume, features, and usage.",
      "They are especially convenient if you already use Apple devices. If you use another phone platform or prefer long listening sessions without in-ear tips, compare other earbuds or over-ear headphones before buying.",
    ],
    takeaway: "A portable option for Apple users who prefer in-ear headphones and want noise-control features.",
  },
  {
    id: "laptop-buying-guide-memory-storage",
    title: "Laptop Buying Guide: How Much RAM and Storage Do You Need?",
    excerpt: "A straightforward way to compare 16GB and 36GB memory configurations and choose storage that fits your habits.",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=900&h=600&fit=crop",
    date: "October 12, 2026",
    readTime: "5 min read",
    category: "Guides",
    content: [
      "Start with the work you do, not the biggest numbers on a spec sheet. Web browsing, video calls, and documents usually need less memory than large creative projects, virtual machines, or working with many demanding apps at once.",
      "Storage fills up with applications, photos, video, and offline files. If you plan to keep a large media library on your laptop, a 1TB SSD offers more room than a 512GB drive. Cloud storage and external drives can help, but they are not a substitute for space you need offline.",
      "Our catalog includes a Dell XPS 15 with 16GB RAM and 512GB SSD, and a MacBook Pro with 36GB RAM and 1TB SSD. Compare the software you use, operating system preference, display, battery, and budget before deciding between them.",
    ],
    takeaway: "Match memory and storage to your actual applications and files, then compare the whole laptop—not just one spec.",
  },
  {
    id: "everyday-tech-accessories-kit",
    title: "The Everyday Tech Kit: Three Accessories That Earn Their Place",
    excerpt: "A capable charger, comfortable mouse, and reliable power bank can make a phone-and-laptop setup more useful.",
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=900&h=600&fit=crop",
    date: "October 10, 2026",
    readTime: "4 min read",
    category: "Accessories",
    content: [
      "Accessories are most useful when they solve a real daily annoyance. A power bank can keep devices running away from a wall outlet; the Anker 737 in our catalog is listed at 24,000mAh with up to 140W output. Confirm that your device supports the charging standard and cable you plan to use.",
      "A comfortable mouse can make a big difference if you work at a desk for hours. The Logitech MX Master 3S offers multi-device connectivity and a high-resolution sensor, features that can be handy for switching between work computers.",
      "Before buying any charger or power bank, check your device's supported wattage, port, and cable. Higher maximum output does not force a device to charge faster than it is designed to, and airline rules may limit the battery capacity you can bring onboard.",
    ],
    takeaway: "Buy accessories to solve a specific need, and check device compatibility before checkout.",
  },
];

const Blog = () => {
  const { siteContent } = useSiteData();
  const visibleSource = siteContent.blogPosts.length > 0 ? siteContent.blogPosts : starterBlogPosts;
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedArticle, setSelectedArticle] = useState<BlogPost | null>(null);
  const featuredArticle = visibleSource[0];
  const visibleArticles = useMemo(
    () => visibleSource.filter((article) => activeCategory === "All" || article.category === activeCategory),
    [activeCategory, visibleSource],
  );
  const categories = ["All", ...Array.from(new Set(visibleSource.map((article) => article.category)))];

  if (!featuredArticle) return <div className="min-h-screen pt-20" />;

  return (
    <main className="min-h-screen pt-24">
      <div className="container mx-auto px-4 py-8">
        <ScrollReveal>
          <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-blue/20 bg-brand-blue/5 px-3 py-1 text-xs font-semibold text-brand-blue">
                <Sparkles className="h-3.5 w-3.5" /> The Johnson Gadgets Journal
              </div>
              <h1 className="font-display text-3xl font-bold text-brand-navy md:text-4xl">Good tech. Better decisions.</h1>
              <p className="mt-3 max-w-2xl text-text-muted">
                Straightforward device reviews, buying advice, and practical guides from the Johnson Gadgets team.
              </p>
            </div>
            <Link to="/shop" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-blue hover:underline">
              Browse the store <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <button
            type="button"
            onClick={() => setSelectedArticle(featuredArticle)}
            className="group mb-10 grid w-full overflow-hidden rounded-2xl border border-border bg-brand-white text-left shadow-sm transition-all hover:border-brand-blue/40 hover:shadow-lg md:grid-cols-2"
          >
            <div className="aspect-[16/10] overflow-hidden md:aspect-auto">
              <img src={featuredArticle.image} alt="iPhone 16 Pro Max" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="flex flex-col justify-center p-6 md:p-10">
              <span className="mb-4 font-accent text-sm font-semibold text-brand-red">Featured · {featuredArticle.category}</span>
              <h2 className="font-display text-2xl font-bold text-brand-navy transition-colors group-hover:text-brand-blue md:text-3xl">{featuredArticle.title}</h2>
              <p className="mt-4 text-text-muted">{featuredArticle.excerpt}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue">Read the guide <ArrowRight className="h-4 w-4" /></span>
            </div>
          </button>
        </ScrollReveal>

        <div className="mb-6 flex flex-wrap gap-2" aria-label="Filter articles by category">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${activeCategory === category ? "border-brand-red bg-brand-red text-brand-white" : "border-border bg-brand-white text-text-muted hover:border-brand-blue hover:text-brand-blue"}`}
            >
              {category}
            </button>
          ))}
        </div>

        <p className="mb-5 text-sm text-muted-foreground">{visibleArticles.length} articles</p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visibleArticles.map((article, index) => (
            <ScrollReveal key={article.id} delay={Math.min(index % 3, 2) * 100}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-brand-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue/40 hover:shadow-lg">
                <button type="button" onClick={() => setSelectedArticle(article)} className="aspect-[16/10] overflow-hidden text-left">
                  <img src={article.image} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                </button>
                <div className="flex flex-1 flex-col space-y-3 p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-text-muted">
                    <span className="font-semibold text-brand-blue">{article.category}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{article.date}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{article.readTime}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-brand-navy transition-colors group-hover:text-brand-blue">{article.title}</h2>
                  <p className="flex-1 text-sm text-text-muted">{article.excerpt}</p>
                  <button type="button" onClick={() => setSelectedArticle(article)} className="inline-flex w-fit items-center pt-1 text-sm font-semibold text-brand-red hover:underline">
                    Read article <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <Dialog open={selectedArticle !== null} onOpenChange={(open) => !open && setSelectedArticle(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {selectedArticle && (
            <>
              <img src={selectedArticle.image} alt={selectedArticle.title} className="-mx-6 -mt-6 mb-2 max-h-64 w-[calc(100%+3rem)] object-cover" />
              <DialogHeader>
                <p className="font-accent text-sm font-semibold text-brand-blue">{selectedArticle.category} · {selectedArticle.date} · {selectedArticle.readTime}</p>
                <DialogTitle className="pr-6 font-display text-2xl leading-tight text-brand-navy">{selectedArticle.title}</DialogTitle>
                <DialogDescription>{selectedArticle.excerpt}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm leading-7 text-text-muted">
                {selectedArticle.content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <div className="rounded-lg border border-brand-blue/20 bg-brand-blue/5 p-4 text-brand-navy">
                  <span className="font-semibold text-brand-red">The takeaway: </span>{selectedArticle.takeaway}
                </div>
              </div>
              <Link to="/shop" onClick={() => setSelectedArticle(null)} className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-brand-blue hover:underline">
                Explore products <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default Blog;
