import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { CartView } from "@/components/checkout/CartView";
import { getCatalog } from "@/lib/catalog";
import { shopOf } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const shop = shopOf(await getCatalog());
  return (
    <>
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/cart", label: "Cart" },
        ]}
        title="Shopping Cart"
        description="Review your selected products, licences and installation plans."
      />
      <div className="bg-soft">
        <div className="container-x py-10">
          <CartView shop={shop} />
        </div>
      </div>
    </>
  );
}
