/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { getCategory, getProducts } from "@/lib/woo";
import { HOME_LOOKS, HOME_TABS, MENU_CATEGORIES, SITE, categoryLabel } from "@/lib/config";
import { decodeEntities } from "@/lib/format";
import type { WCProduct } from "@/lib/types";
import { CONTACT } from "@/lib/contact";
import { LOGO_URL } from "@/lib/site-urls";
import { ProductCard } from "@/components/ProductCard";
import { Carousel } from "@/components/Carousel";
import { FeaturedSlider } from "@/components/FeaturedSlider";
import { Tabs } from "@/components/Tabs";
import { Reveal } from "@/components/Reveal";
import { FitStyleGuide } from "@/components/FitStyleGuide";
import { getSizeGuide } from "@/lib/guides";
import { ShowroomRail, type Garment, type RailProduct } from "@/components/ShowroomRail";
import railGarments from "@/lib/rail-garments.json";

/** The "On the Rail" homepage section is temporarily hidden. Set to true to show it again. */
const SHOW_RAIL: boolean = false;

const RAIL_GARMENTS = railGarments as { productId: number; front: Garment; back?: Garment }[];

/** Hero photo: a real Shop Celino model shot (from the store's own product photography, white studio backdrop). */
const HERO_IMAGE = {
  src: "https://wp.shopcelino.com/wp-content/uploads/2026/09/CEWM0163.jpg",
  alt: "Model wearing a yellow off-the-shoulder blouse from Shop Celino",
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Organization + WebSite structured data (real store details; search box points at the shop search). */
const siteLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.name,
      url: `${SITE.url}/`,
      logo: LOGO_URL,
      email: CONTACT.email,
      telephone: CONTACT.phone,
      address: { "@type": "PostalAddress", streetAddress: "102 Central Ave Ste 1317", addressLocality: "Sweet Grass", addressRegion: "MT", postalCode: "59484", addressCountry: "US" },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      name: SITE.name,
      url: `${SITE.url}/`,
      publisher: { "@id": `${SITE.url}/#organization` },
      potentialAction: { "@type": "SearchAction", target: `${SITE.url}/shop?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ],
};

export default function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-[640px] bg-[color-mix(in_srgb,var(--secondary-color)_55%,var(--card-background))] sm:h-[760px] lg:h-[clamp(560px,42vw,780px)]" />
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-5 px-5 py-20 md:grid-cols-4 md:px-8">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-[3/4] rounded-xl bg-card" />)}
      </div>
    </div>
  );
}

async function HomeContent() {
  const [hero, sale, tabData, catTiles, looks] = await Promise.all([
    // Every published featured product (newest first) for the Featured Pieces slider,
    // loaded in pages of 12 so each page's card details load the same way as before.
    getProducts({ category: "featured", perPage: 12 }).then(async (first) => {
      const more = await Promise.all(
        Array.from({ length: Math.min(first.totalPages, 4) - 1 }, (_, i) => getProducts({ category: "featured", perPage: 12, page: i + 2 })),
      );
      const seen = new Set<number>();
      const products = [first, ...more].flatMap((r) => r.products).filter((p) => !seen.has(p.id) && seen.add(p.id));
      return { ...first, products };
    }),
    getProducts({ onSale: true, perPage: 1 }),
    Promise.all(HOME_TABS.map((t) => getProducts({ category: t.slug, perPage: 10 }))),
    Promise.all(
      MENU_CATEGORIES.map(async (c) => {
        const { products, total } = await getProducts({ category: c.slug, perPage: 1 });
        return { ...c, product: products[0] as WCProduct | undefined, total };
      }),
    ),
    Promise.all(
      HOME_LOOKS.map(async (l) => {
        // Newest product's photo; count = published products in the category.
        const [cat, list] = await Promise.all([getCategory(l.slug), getProducts({ category: l.slug, perPage: 1 })]);
        return { ...l, cat, total: list.total, product: list.products[0] as WCProduct | undefined };
      }),
    ),
  ]);

  const saleCount = sale.total;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
      {/* HERO — one full-width studio photo: model on the right, text on the left.
          The photo's white backdrop is multiplied into the brand cream so it reads as one image edge to edge. */}
      <section className="relative isolate flex flex-col overflow-hidden bg-[color-mix(in_srgb,var(--secondary-color)_55%,var(--card-background))] text-heading lg:block lg:h-[clamp(560px,42vw,780px)]">
        <div className="relative order-2 h-[380px] mix-blend-multiply [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] sm:h-[500px] lg:absolute lg:right-[2vw] lg:top-0 lg:aspect-square lg:h-auto lg:w-[min(58vw,1120px)] lg:[mask-image:linear-gradient(to_right,transparent,black_24%)]">
          <Image
            src={HERO_IMAGE.src}
            alt={HERO_IMAGE.alt}
            fill
            sizes="(min-width:1024px) 58vw, 100vw"
            quality={80}
            fetchPriority="high"
            loading="eager"
            className="object-cover object-[50%_0%]"
          />
        </div>

        <div className="relative order-1 mx-auto w-full max-w-[1440px] px-4 pb-6 pt-10 md:px-8 md:pt-14 lg:flex lg:h-full lg:items-center lg:py-0">
          <div className="hero-glass max-w-[560px] animate-[fadein_.9s_ease] lg:max-w-[min(600px,42vw)] xl:max-w-[min(640px,42vw)]">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[13px] font-semibold uppercase tracking-[0.25em] text-primary-hover">Women&apos;s Fashion</p>
              {saleCount > 0 && (
                <Link href="/shop?sale=1" className="rounded-full border border-primary-hover/50 px-3 py-0.5 text-[13px] text-primary-hover transition hover:bg-heading hover:text-white">
                  Sale on now
                </Link>
              )}
            </div>
            <h1 className="mt-5 text-[38px] leading-[1.15] sm:text-[48px] lg:text-[44px] xl:text-[56px] 2xl:text-[62px]">{SITE.tagline}</h1>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed tracking-wide text-heading/80">
              Dresses, lingerie, sleepwear, blouses and sweaters, chosen to take you from morning to night.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/shop"
                className="inline-flex items-center rounded-full bg-heading px-8 py-4 text-[14px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-primary hover:text-heading"
              >
                Shop Now
              </Link>
              <Link
                href="/shop?category=new-arrival"
                className="group glass-chip inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-semibold uppercase tracking-[0.12em] text-heading/85 transition-colors hover:border-primary hover:text-primary-hover"
              >
                New Arrivals <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY STRIP */}
      <section className="relative z-10 mx-auto max-w-[1440px] px-4 md:px-8 lg:-mt-8" aria-labelledby="home-cats">
        <h2 id="home-cats" className="sr-only">Shop by category</h2>
        <div className="glass glass-card no-scrollbar relative flex gap-6 overflow-x-auto rounded-3xl px-5 py-7 md:justify-between md:px-8">
          {catTiles.filter((c) => c.total > 0).map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className="group flex w-24 shrink-0 flex-col items-center gap-3 text-center">
              <span className="size-20 overflow-hidden rounded-full border border-white bg-card p-1 shadow-[0_10px_22px_-14px_rgba(34,32,29,.55)] transition group-hover:-translate-y-1 group-hover:border-primary">
                {c.product?.images[0] ? (
                  <img
                    src={c.product.images[0].thumbnail}
                    alt=""
                    loading="lazy"
                    className="size-full rounded-full object-cover object-top transition duration-500 group-hover:scale-110"
                  />
                ) : null}
              </span>
              <span className="text-[13px] leading-tight group-hover:text-primary-hover">{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST SELLERS / NEW ARRIVALS */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-8" aria-labelledby="home-picks">
        <h2 id="home-picks" className="sr-only">Best sellers and new arrivals</h2>
        <Reveal>
          <Tabs
            tabs={HOME_TABS.map((t, i) => ({
              label: t.label,
              content: tabData[i].products.length ? (
                <Carousel label={t.label}>
                  {tabData[i].products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </Carousel>
              ) : (
                <p className="text-center text-muted">We couldn&apos;t load these styles just now. Please refresh the page in a moment.</p>
              ),
            }))}
          />
        </Reveal>
        <div className="mt-10 text-center">
          <Link href="/shop" className="glass-chip inline-flex items-center gap-2 rounded-full px-7 py-3 text-[15px] font-semibold transition-colors hover:border-primary hover:text-primary-hover">
            View all products <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="overflow-hidden border-y border-white/80 bg-accent/70 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_12px_30px_-24px_rgba(34,32,29,.5)]" aria-label={SITE.tagline}>
        <div className="flex w-max animate-marquee whitespace-nowrap" aria-hidden>
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="font-display flex items-center text-3xl md:text-[44px]">
              <span className="px-8">{SITE.tagline}</span>
              <span className="text-primary">★</span>
            </span>
          ))}
        </div>
      </section>

      {/* CHOOSE YOUR LOOK */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-8">
        <Reveal>
          <h2 className="text-center text-[34px] md:text-[44px]">Choose Your Look</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {looks.filter((l) => l.total > 0).map((l, i) => (
            <Reveal key={l.slug} delay={i * 120}>
              <Link
                href={`/shop?category=${l.slug}`}
                className="group relative flex h-[440px] flex-col overflow-hidden rounded-3xl bg-card shadow-[0_24px_50px_-28px_rgba(34,32,29,.55)] ring-1 ring-white/70 transition duration-500 hover:-translate-y-1 hover:shadow-[0_32px_60px_-28px_rgba(34,32,29,.6)] md:h-[520px]"
              >
                {l.product?.images[0] && (
                  <img
                    src={l.product.images[0].src}
                    srcSet={l.product.images[0].srcset}
                    sizes="(min-width:768px) 33vw, 100vw"
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover object-top transition duration-[1.2s] group-hover:scale-105"
                  />
                )}
                {/* Frosted-glass caption over the photo */}
                <div className="glass relative m-4 rounded-2xl px-5 py-4">
                  <h3 className="text-2xl">{l.title}</h3>
                  <p className="mt-2 text-sm text-foreground/75">{l.total} pieces</p>
                </div>
                <span className="relative m-6 mt-auto w-fit rounded-full bg-heading px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(34,32,29,.6)] ring-1 ring-white/20 transition group-hover:bg-primary group-hover:text-heading">
                  Shop {l.cat ? categoryLabel(l.cat.slug, decodeEntities(l.cat.name)) : "now"}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED GRID */}
      {hero.products.length > 2 && (
        <section className="border-y border-white/70 bg-card/40">
          <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-8">
            <Reveal>
              <h2 className="text-center text-[34px] md:text-[44px]">Featured Pieces</h2>
              <p className="mx-auto mt-4 max-w-xl text-center text-[16px] leading-relaxed text-foreground/75">
                Explore our handpicked women&apos;s fashion pieces, selected to bring effortless style to your everyday wardrobe.
              </p>
            </Reveal>
            <Reveal className="mt-12">
              <FeaturedSlider label="Featured Pieces">
                {hero.products.map((p) => (
                  <div key={p.id}>
                    <ProductCard product={p} />
                  </div>
                ))}
              </FeaturedSlider>
            </Reveal>
          </div>
        </section>
      )}

      {/* FIT & STYLE GUIDE — last section, right above the footer */}
      <Suspense fallback={<GuideSkeleton />}>
        <GuideSection />
      </Suspense>

      {/* ON THE RAIL — garments hanging on a clothes rail; directly after the Fit & Style Guide.
          Temporarily hidden: set SHOW_RAIL to true to bring it back (code and images are unchanged). */}
      {SHOW_RAIL && (
        <Suspense fallback={<RailSkeleton />}>
          <RailSection />
        </Suspense>
      )}
    </>
  );
}

/** Real Shop Celino product photos chosen for the Fit & Style Guide (full-length dress for fit, everyday outfits for style). */
const GUIDE_IMAGES = {
  size: { src: "https://wp.shopcelino.com/wp-content/uploads/2026/09/CEBDR065_1.jpg", alt: "Model in an olive belted maxi dress with a side slit against a warm beige wall", position: "50% 8%" },
  style: { src: "https://wp.shopcelino.com/wp-content/uploads/2026/09/CEBL152_1.jpg", alt: "Model in a grey tunic top and jeans at an outdoor café" },
  drawer: { src: "https://wp.shopcelino.com/wp-content/uploads/2026/09/CESW033_1.jpg", alt: "Model in a white long-sleeve top and jeans outdoors" },
};

/** Fit & Style Guide: real product sizes (see lib/guides.ts) and real store photos. */
async function GuideSection() {
  const sizeTabs = await getSizeGuide();
  return <FitStyleGuide sizeTabs={sizeTabs} images={GUIDE_IMAGES} />;
}

/**
 * "On the Rail": garments cut out of each product's own photos (no models), listed in
 * lib/rail-garments.json. Name, slug and price come live from the store; a product that is
 * no longer published simply drops off the rail.
 */
async function RailSection() {
  const ids = RAIL_GARMENTS.map((g) => g.productId);
  if (ids.length < 5) return null;
  const { products } = await getProducts({ include: ids, perPage: ids.length });
  const byId = new Map(products.map((p) => [p.id, p]));
  const items: RailProduct[] = RAIL_GARMENTS.flatMap((g) => {
    const p = byId.get(g.productId);
    if (!p) return [];
    return [{ id: p.id, name: p.name, slug: p.slug, on_sale: p.on_sale, prices: p.prices, front: g.front, ...(g.back ? { back: g.back } : {}) }];
  });
  if (items.length < 5) return null;
  const ticker = ["New Arrivals", ...MENU_CATEGORIES.slice(0, 5).map((c) => c.label), SITE.name];
  return <ShowroomRail products={items} ticker={ticker} />;
}

function RailSkeleton() {
  return (
    <div className="animate-pulse border-t border-white/70 bg-card/40 px-5 py-20" aria-hidden>
      <div className="mx-auto h-28 max-w-md rounded-2xl bg-white/50" />
      <div className="mx-auto mt-10 h-[440px] max-w-[1180px] rounded-3xl bg-white/40 md:h-[520px]" />
    </div>
  );
}

function GuideSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] animate-pulse px-5 py-20 md:px-8" aria-hidden>
      <div className="mx-auto h-28 max-w-md rounded-2xl bg-white/50" />
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="aspect-[4/3] rounded-3xl bg-white/50" />
        <div className="aspect-[4/3] rounded-3xl bg-white/50" />
      </div>
    </div>
  );
}
