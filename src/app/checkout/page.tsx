import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { getCatalog } from "@/lib/catalog";
import { shopOf } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const shop = shopOf(await getCatalog());
  return (
    <>
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/cart", label: "Cart" },
          { href: "/checkout", label: "Checkout" },
        ]}
        title="Secure Checkout"
        description="Enter your delivery address, then pay securely with Razorpay."
      />
      <div className="bg-soft">
        <div className="container-x py-10">
          <CheckoutForm shop={shop} />
        </div>
      </div>
    </>
  );
}
