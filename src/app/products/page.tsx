import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ProductsExplorer } from "@/components/ProductsExplorer";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/lib/catalog";
import { absUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Herbalife Products & Kits",
  description: "All Herbalife Nutrition shakes, protein, energy drinks and kits in our store. Filter by category and price, and order online in India.",
  alternates: { canonical: "/products" },
  openGraph: { url: "/products" },
};

export default async function ProductsPage() {
  const { products, categories } = await getCatalog();
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BitesOfWellness Products",
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absUrl(`/products/${p.slug}`),
      name: p.name,
    })),
  };

  return (
    <>
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/products", label: "Products" },
        ]}
        title="Herbalife Products & Kits"
        description="Shakes, protein, energy drinks and ready-made kits. Filter by category or price."
      />
      <div className="container-x py-10">
        <ProductsExplorer products={products} categories={categories} />
      </div>
      <JsonLd data={itemList} />
    </>
  );
}
