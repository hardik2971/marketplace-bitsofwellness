import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/PageHeader";
import { ProductImage } from "@/components/ProductImage";
import { PurchaseBox } from "@/components/PurchaseBox";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { getCatalog } from "@/lib/catalog";
import { absUrl, inr, site } from "@/lib/site";

export async function generateStaticParams() {
  return (await getCatalog()).products.map((p) => ({ slug: p.slug }));
}

/** Links end in the product's id, so old ones keep working after a product is renamed. */
async function find(params: Promise<{ slug: string }>) {
  const id = Number((await params).slug.split("-").pop());
  const catalog = await getCatalog();
  return { catalog, p: catalog.products.find((x) => x.id === id) };
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { p } = await find(params);
  if (!p) return {};
  const description = `${p.name}, ${inr(p.price)}. ${p.description}`.slice(0, 160);
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      type: "website",
      url: `/products/${p.slug}`,
      title: p.name,
      description,
      ...(p.image ? { images: [{ url: p.image, alt: p.name }] } : {}),
    },
    twitter: { title: p.name, description, ...(p.image ? { images: [p.image] } : {}) },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { catalog, p } = await find(params);
  if (!p) notFound();

  const others = catalog.products.filter((x) => x.id !== p.id);
  const related = [...others.filter((x) => x.category === p.category), ...others.filter((x) => x.category !== p.category)].slice(0, 4);
  const url = absUrl(`/products/${p.slug}`);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    sku: String(p.id),
    ...(p.image ? { image: [p.image] } : {}),
    category: p.categoryLabel,
    ...(/herbalife/i.test(p.name) ? { brand: { "@type": "Brand", name: "Herbalife" } } : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: p.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${site.url}/#organization` },
    },
  };

  return (
    <>
      <div className="bg-soft">
        <div className="container-x py-8 lg:py-10">
          <Breadcrumbs
            crumbs={[
              { href: "/", label: "Home" },
              p.isKit ? { href: "/kits", label: "Kits" } : { href: "/products", label: "Products" },
              { href: `/products/${p.slug}`, label: p.name },
            ]}
          />
          <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-10">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-white lg:sticky lg:top-24">
              <ProductImage src={p.image} alt={p.name} eager sizes="(min-width: 1024px) 50vw, 100vw" className="p-4" />
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-sm font-medium text-brand-600">{p.categoryLabel}</p>
                <h1 className="mt-2 text-2xl leading-tight font-semibold text-ink sm:text-[32px]">{p.name}</h1>
              </div>
              <PurchaseBox id={p.id} slug={p.slug} name={p.name} price={p.price} mrp={p.mrp} delivery={catalog.delivery} />
              <section aria-labelledby="about-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <h2 id="about-title" className="text-lg font-semibold text-ink">
                  About this {p.isKit ? "kit" : "product"}
                </h2>
                <p className="mt-3 text-base leading-7 whitespace-pre-line text-body">{p.description}</p>
                <p className="mt-5 border-t border-line pt-4 text-sm leading-6 text-muted">
                  This product is not a medicine and is not meant to diagnose, treat, cure or prevent any disease. Read the label before use. Ask
                  your doctor first if you are pregnant, breastfeeding, have an allergy or a health condition, or take medication.
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-x py-14">
          <h2 id="related-title" className="mb-6 text-2xl font-semibold text-ink">
            You May Also Like
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}

      <JsonLd data={productLd} />
    </>
  );
}
