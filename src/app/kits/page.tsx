import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ProductCard } from "@/components/ProductCard";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Herbalife Kits",
  description: "Ready-made Herbalife Nutrition kits: products that go together, in one pack. Order online with delivery in India.",
  alternates: { canonical: "/kits" },
  openGraph: { url: "/kits" },
};

/** Products in the admin's "Combos" category. */
export default async function KitsPage() {
  const kits = (await getCatalog()).products.filter((p) => p.isKit);
  return (
    <>
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/kits", label: "Kits" },
        ]}
        title="Our Kits"
        description="Products that go together, in one pack."
      />
      <div className="container-x py-10">
        {kits.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {kits.map((p, i) => (
              <ProductCard key={p.id} product={p} headingLevel="h2" eager={i < 2} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <p className="text-lg font-semibold text-ink">No kits right now.</p>
            <Link href="/products" className="btn-primary mt-6">
              Browse Products
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
