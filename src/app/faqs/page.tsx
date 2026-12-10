import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Faq } from "@/components/Faq";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "FAQs – Orders, Delivery & Payment",
  description:
    "Answers to common questions about ordering Herbalife products and kits from BitesOfWellness: delivery, payment, refunds and choosing a product.",
  alternates: { canonical: "/faqs" },
  openGraph: { url: "/faqs" },
};

export default async function FaqsPage() {
  const { faqs } = await getCatalog();
  return (
    <>
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/faqs", label: "FAQs" },
        ]}
        title="Frequently Asked Questions"
        description="Ordering, delivery, payment and choosing a product."
      />
      <section aria-labelledby="all-q" className="container-x max-w-5xl py-12 lg:py-16">
        <h2 id="all-q" className="sr-only">All questions</h2>
        <Faq items={faqs} />
        <p className="mt-10 text-center text-base text-body">
          Still have questions?{" "}
          <Link href="/contact-us" className="font-semibold text-brand-600 underline underline-offset-2">
            Contact our support team
          </Link>
        </p>
      </section>
    </>
  );
}
