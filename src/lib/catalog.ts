import "server-only";
import { cache } from "react";
import { builtInProducts, categories as knownCategories, type Product, type ThumbIcon } from "@/data/products";
import { builtInPlans, type Plan } from "@/data/installation";
import { builtInFaqs, builtInTestimonials } from "@/data/content";
import type { Testimonial } from "@/components/Testimonials";
import { adminConfigured, adminHeaders, adminUrl } from "./admin-api";
import { DEFAULT_SITE_URL, GST_PERCENT, site, social, USD_RATE } from "./site";

export type Category = { key: string; label: string };
export type CatalogFaq = { q: string; a: string; home: boolean };

export type Catalog = {
  products: Product[];
  categories: Category[];
  plans: Plan[];
  testimonials: Testimonial[];
  faqs: CatalogFaq[];
  contact: { email: string; phone: string; whatsapp: string };
  social: { key: (typeof social)[number]["key"]; label: string; href: string }[];
  gstPercent: number;
  usdRate: number;
};

/** What the admin's /api/v1/market sends. */
type Feed = {
  products: {
    slug: string;
    name: string;
    title: string;
    type: string;
    category: string;
    price: number;
    oldPrice: number;
    extendedPrice: number;
    tagline: string;
    summary: string;
    image: string;
    chips: string[];
    techStack: string[];
    integrations: string[];
    version: string;
    platform: string;
    releasedAt: string;
    updatedOn: string;
    rating: number;
    sales: number;
    icon: string;
    theme: { from: string; to: string; ink: string };
    featured: boolean;
    isNew: boolean;
  }[];
  plans: Plan[];
  reviews: Testimonial[];
  faqs: CatalogFaq[];
  settings: {
    email: string;
    phone: string;
    whatsapp: string;
    gstPercent: number;
    usdRate: number;
    social: Record<string, string>;
  };
};

const categoryKey = (label: string) =>
  knownCategories.find((c) => c.label.toLowerCase() === label.toLowerCase())?.key ??
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** "2026-08-10T…" → "10-08-2026", the format used across the site. */
const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("-");

/** This site's own pictures become relative; others must be on a host next.config.ts allows. */
function imageSrc(url: string) {
  if (!url) return undefined;
  for (const own of [site.url, DEFAULT_SITE_URL]) if (url.startsWith(`${own}/images/`)) return url.slice(own.length);
  if (url.startsWith("/")) return url;
  try {
    const u = new URL(url);
    const adminHost = adminConfigured() ? new URL(adminUrl("")).hostname : "";
    return u.hostname.endsWith(".public.blob.vercel-storage.com") || u.hostname === adminHost ? url : undefined;
  } catch {
    return undefined;
  }
}

function fromFeed(f: Feed): Catalog {
  const products = f.products.map(
    (p): Product => ({
      slug: p.slug,
      name: p.name,
      title: p.title,
      type: p.type === "addon" ? "addon" : "app",
      category: categoryKey(p.category),
      categoryLabel: p.category,
      featured: p.featured,
      isNew: p.isNew,
      price: p.price,
      oldPrice: p.oldPrice > p.price ? p.oldPrice : undefined,
      extendedPrice: p.extendedPrice,
      rating: p.rating || undefined,
      sales: p.sales || undefined,
      theme: { from: p.theme.from, to: p.theme.to, ink: p.theme.ink === "dark" ? "dark" : "light" },
      icon: p.icon as ThumbIcon,
      tagline: p.tagline,
      chips: p.chips,
      summary: p.summary,
      version: p.version,
      releaseDate: day(p.releasedAt),
      lastUpdate: day(p.updatedOn),
      platform: p.platform,
      techStack: p.techStack,
      integrations: p.integrations,
      image: imageSrc(p.image),
    }),
  );
  const s = f.settings;
  const whatsapp = s.whatsapp || site.whatsapp;
  return {
    products,
    categories: categoriesOf(products),
    plans: f.plans,
    testimonials: f.reviews,
    faqs: f.faqs,
    contact: { email: s.email || site.email, phone: s.phone || site.phone, whatsapp },
    social: social
      .map((x) => ({ ...x, href: x.key === "whatsapp" ? `https://wa.me/${whatsapp}` : (s.social[x.key] ?? "") }))
      .filter((x) => x.href),
    gstPercent: s.gstPercent,
    usdRate: s.usdRate,
  };
}

const categoriesOf = (products: Product[]) =>
  [...new Map(products.map((p) => [p.category, { key: p.category, label: p.categoryLabel }])).values()].sort((a, b) =>
    a.label.localeCompare(b.label),
  );

/** The catalogue that ships with the code: shown only until the admin is connected. */
const builtIn = (): Catalog => ({
  products: builtInProducts,
  categories: categoriesOf(builtInProducts),
  plans: builtInPlans,
  testimonials: builtInTestimonials,
  faqs: builtInFaqs,
  contact: { email: site.email, phone: site.phone, whatsapp: site.whatsapp },
  social: social.map((x) => (x.key === "whatsapp" ? { ...x, href: `https://wa.me/${site.whatsapp}` } : { ...x })),
  gstPercent: GST_PERCENT,
  usdRate: USD_RATE,
});

let lastGood: Catalog | undefined;

/**
 * Products, plans, reviews, FAQs and contact details from the admin, refreshed every minute.
 * If the admin can't be reached, the last good copy is used; with none, the page fails and
 * Next keeps serving the previous version of it, so wrong prices are never shown.
 */
export const getCatalog = cache(async (): Promise<Catalog> => {
  if (!adminConfigured()) return builtIn();
  try {
    const res = await fetch(adminUrl("/market"), {
      headers: adminHeaders(),
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`catalogue request failed (${res.status})`);
    return (lastGood = fromFeed((await res.json()) as Feed));
  } catch (e) {
    console.error("[catalog]", (e as Error).message);
    if (lastGood) return lastGood;
    // A deploy shouldn't fail because the admin is restarting; pages refresh within a minute.
    if (process.env.NEXT_PHASE === "phase-production-build") return builtIn();
    throw e;
  }
});

/** The rows of the plan comparison table: every feature any plan has, in plan order. */
export const planFeatures = (plans: Plan[]) =>
  [...new Set(plans.flatMap((p) => p.features))].map((label) => ({ label, values: plans.map((p) => p.features.includes(label)) }));
