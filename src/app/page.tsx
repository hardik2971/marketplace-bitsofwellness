import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import heroImage from "../../public/images/hero.webp";
import whyImage from "../../public/images/juice.webp";
import { ArrowRight, FileText, Flame, Layers, MessageCircle, PackageSearch, Search, ShieldCheck, Truck, Wallet } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeading, CenterHeading } from "@/components/SectionHeading";
import { Testimonials } from "@/components/Testimonials";
import { Faq } from "@/components/Faq";
import { getCatalog } from "@/lib/catalog";
import { inr, site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const { products, categories, testimonials, faqs, delivery } = await getCatalog();
  const kits = products.filter((p) => p.isKit);
  const singles = products.filter((p) => !p.isKit);
  // "Featured" in the admin first, then the rest to fill the rows.
  const featured = [...singles.filter((p) => p.featured), ...singles.filter((p) => !p.featured)].slice(0, 8);
  const homeFaqs = faqs.filter((f) => f.home);

  const reasons = [
    {
      title: delivery.charge > 0 ? `Free Delivery from ${inr(delivery.freeAbove)}` : "Free Delivery",
      text: delivery.charge > 0 ? `Smaller orders have a ${inr(delivery.charge)} delivery charge, shown before you pay.` : "There is no delivery charge on any order.",
      Icon: Truck,
    },
    { title: "Secure Payment", text: "Pay by UPI, card, net banking or wallet on Razorpay's own page. We never see your card details.", Icon: ShieldCheck },
    { title: "Clear Prices", text: "Prices include all taxes. What you see in the cart is what you pay.", Icon: Wallet },
    { title: "Follow Your Order", text: "See when your order is packed, shipped and delivered in your account.", Icon: PackageSearch },
    { title: "Invoice for Every Order", text: "Download the invoice as a PDF from your account at any time.", Icon: FileText },
    { title: "Help on WhatsApp", text: "Not sure which product to choose? Message us and we'll help.", Icon: MessageCircle },
  ];

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-line bg-brand-50">
        {/* Healthy-food flat lay with a soft light wash so the headline stays readable */}
        <Image src={heroImage} alt="" fill preload fetchPriority="high" quality={60} sizes="100vw" placeholder="blur" className="-z-20 object-cover" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_65%_at_50%_50%,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.78)_55%,rgba(241,248,234,0.45)_100%)]"
        />
        <div className="container-x flex flex-col items-center py-16 text-center sm:py-24 lg:py-28">
          <h1
            id="hero-title"
            className="max-w-4xl text-[34px] leading-[1.12] font-semibold tracking-tight text-ink sm:text-5xl lg:text-[60px] lg:leading-[1.08]"
          >
            Herbalife Nutrition Products &amp; Kits
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-body sm:text-lg">
            Shakes, protein, energy drinks and ready-made kits. Order online and get them delivered to your home.
          </p>

          <form action="/products" method="get" role="search" className="mt-10 w-full max-w-[580px]">
            <label htmlFor="hero-search" className="sr-only">
              Search products
            </label>
            <div className="flex items-center gap-2 rounded-full border border-gray-300 bg-white py-1.5 pr-1.5 pl-4 shadow-card focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
              <Search aria-hidden="true" className="size-5 shrink-0 text-muted" />
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder="Search products, e.g. Formula 1"
                autoComplete="off"
                className="h-9 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-gray-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white hover:bg-brand-700"
              >
                <ArrowRight aria-hidden="true" className="size-5" />
              </button>
            </div>
          </form>

          {categories.length > 0 && (
            <ul aria-label="Categories" className="mt-5 flex flex-wrap justify-center gap-3">
              {categories.map((c) => (
                <li key={c.key}>
                  <Link
                    href={`/products?category=${encodeURIComponent(c.key)}`}
                    className="inline-flex min-h-9 items-center rounded-full border border-gray-300 bg-white/70 px-4 text-[15px] text-body hover:border-brand-600 hover:text-brand-600"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Featured products */}
      <section aria-labelledby="featured-title" className="container-x py-16 lg:py-20">
        <SectionHeading
          id="featured-title"
          title="Featured Products"
          description="Herbalife Nutrition shakes, protein and energy drinks for your daily routine."
          icon={<Flame aria-hidden="true" className="size-5" />}
          cta={{ href: "/products", label: "View All Products" }}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Kits */}
      {kits.length > 0 && (
        <section aria-labelledby="kits-title" className="cv-auto bg-accent-50 py-16 lg:py-20">
          <div className="container-x">
            <SectionHeading
              id="kits-title"
              title="Our Kits"
              description="Products that go together, in one pack."
              icon={<Layers aria-hidden="true" className="size-5" />}
              cta={{ href: "/kits", label: "View All Kits" }}
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {kits.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials: real ones from the admin */}
      {testimonials.length > 0 && (
        <section aria-labelledby="loved-title" className="cv-auto container-x pt-16 pb-16 lg:pb-20">
          <CenterHeading id="loved-title" title="What Our Customers Say" description="Words from people who have bought from us." />
          <Testimonials items={testimonials} />
        </section>
      )}

      {/* Why shop with us */}
      <section aria-labelledby="why-title" className="cv-auto relative isolate overflow-hidden bg-brand-50 py-16 lg:py-20">
        <Image src={whyImage} alt="" fill quality={60} sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-50/90" />
        <div className="container-x">
          <CenterHeading id="why-title" title="Why Shop With Us" description="Simple ordering, clear prices and help when you need it." />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ title, text, Icon }) => (
              <li key={title} className="rounded-2xl bg-white p-6">
                <span className="inline-flex size-14 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Icon aria-hidden="true" className="size-7" strokeWidth={1.8} />
                </span>
                <h3 className="mt-6 text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-3 text-base leading-6 text-body">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      {homeFaqs.length > 0 && (
        <section aria-labelledby="faq-title" className="cv-auto py-16 lg:py-20">
          <div className="container-x">
            <CenterHeading id="faq-title" title="Have Questions? We've Got Answers" description="Quick answers about ordering, delivery and payment." />
            <Faq items={homeFaqs} />
            <div className="mt-10 flex justify-center">
              <Link href="/faqs" className="btn-outline px-6 py-3 text-base">
                View All FAQs
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
