import "server-only";
import { cache } from "react";
import type { Testimonial } from "@/components/Testimonials";
import { adminConfigured, adminHeaders, adminUrl } from "./admin-api";
import type { Product } from "./catalog-types";
import type { Delivery } from "./pricing";
import { site, social } from "./site";

export type Category = { key: string; label: string };
export type CatalogFaq = { q: string; a: string; home: boolean };

export type Catalog = {
  products: Product[];
  categories: Category[];
  testimonials: Testimonial[];
  faqs: CatalogFaq[];
  contact: { email: string; phone: string; whatsapp: string };
  social: { key: (typeof social)[number]["key"]; label: string; href: string }[];
  delivery: Delivery;
};

/** What the admin's /api/v1/market sends. */
type Feed = {
  products: {
    id: number;
    slug: string;
    name: string;
    category: string;
    isKit: boolean;
    price: number;
    mrp: number;
    description: string;
    image: string;
    featured: boolean;
    createdAt: string;
    updatedAt: string;
  }[];
  reviews: Testimonial[];
  faqs: CatalogFaq[];
  delivery: Delivery;
  settings: { email: string; phone: string; whatsapp: string; social: Record<string, string> };
};

const categoryKey = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Photos must be on a host next.config.ts allows. */
function imageSrc(url: string) {
  try {
    const u = new URL(url);
    return u.hostname.endsWith(".public.blob.vercel-storage.com") || u.hostname === new URL(adminUrl("")).hostname ? url : undefined;
  } catch {
    return undefined;
  }
}

function fromFeed(f: Feed): Catalog {
  const products = f.products.map(
    (p): Product => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: categoryKey(p.category),
      categoryLabel: p.isKit ? "Kits" : p.category,
      isKit: p.isKit,
      featured: p.featured,
      price: p.price,
      mrp: p.mrp > p.price ? p.mrp : undefined,
      description: p.description,
      image: imageSrc(p.image),
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }),
  );
  const s = f.settings;
  const whatsapp = s.whatsapp || site.whatsapp;
  return {
    products,
    // In the order the products are in.
    categories: [...new Map(products.map((p) => [p.category, { key: p.category, label: p.categoryLabel }])).values()],
    testimonials: f.reviews,
    faqs: f.faqs,
    contact: { email: s.email || site.email, phone: s.phone || site.phone, whatsapp },
    social: social
      .map((x) => ({ ...x, href: x.key === "whatsapp" ? `https://wa.me/${whatsapp}` : (s.social[x.key] ?? "") }))
      .filter((x) => x.href),
    delivery: f.delivery,
  };
}

/** Only for building the site while the admin can't be reached; pages fill in within a minute of going live. */
const empty = (): Catalog => ({
  products: [],
  categories: [],
  testimonials: [],
  faqs: [],
  contact: { email: site.email, phone: site.phone, whatsapp: site.whatsapp },
  social: [...social],
  delivery: { freeAbove: 0, charge: 0 },
});

let lastGood: Catalog | undefined;

/**
 * Products, kits, delivery charges, reviews, FAQs and contact details from the admin, refreshed every minute.
 * If the admin can't be reached, the last good copy is used; with none, the page fails and
 * Next keeps serving the previous version of it, so wrong prices are never shown.
 */
export const getCatalog = cache(async (): Promise<Catalog> => {
  try {
    if (!adminConfigured()) throw new Error("ADMIN_API_URL or ADMIN_APP_KEY is missing");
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
    if (process.env.NEXT_PHASE === "phase-production-build") return empty();
    throw e;
  }
});
