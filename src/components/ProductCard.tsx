import Link from "next/link";
import { BadgePercent, ShoppingCart } from "lucide-react";
import { discountOf, type Product } from "@/lib/catalog-types";
import { inr } from "@/lib/site";
import { ProductImage } from "./ProductImage";

type Props = {
  product: Product;
  /** Heading level used for the card title so the page outline stays sequential. */
  headingLevel?: "h2" | "h3";
  eager?: boolean;
};

export function ProductCard({ product: p, headingLevel = "h3", eager = false }: Props) {
  const off = discountOf(p);
  const Heading = headingLevel;
  const href = `/products/${p.slug}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card transition-shadow hover:shadow-float">
      <div className="relative aspect-square overflow-hidden border-b border-line bg-white">
        <ProductImage
          src={p.image}
          alt=""
          eager={eager}
          sizes="(min-width: 1280px) 340px, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {off > 0 && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-sale px-2.5 py-1 text-[13px] font-semibold text-white shadow-sm">
            <BadgePercent aria-hidden="true" className="size-3.5" />
            {off}% off
          </span>
        )}
        {p.isKit && (
          <span className="absolute top-2.5 left-2.5 rounded-lg bg-accent-600 px-2.5 py-1 text-[13px] font-semibold text-white shadow-sm">Kit</span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-4 pt-4 pb-4">
        <p className="text-sm text-muted">{p.categoryLabel}</p>
        <Heading className="mt-1 line-clamp-3 text-base leading-6 font-semibold text-ink sm:min-h-[4.5rem]">
          <Link href={href} prefetch={false} className="after:absolute after:inset-0 hover:text-brand-600 focus-visible:outline-none">
            {p.name}
          </Link>
        </Heading>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-4">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-xl font-semibold text-brand-600">
            <span className="sr-only">Price </span>
            {inr(p.price)}
          </span>
          {p.mrp && (
            <s className="text-sm text-muted">
              <span className="sr-only">MRP </span>
              {inr(p.mrp)}
            </s>
          )}
        </p>
        <Link href={href} prefetch={false} className="btn-dark relative z-10 shrink-0 px-3.5 py-2 text-[15px]">
          <ShoppingCart aria-hidden="true" className="size-[18px]" />
          Buy Now<span className="sr-only">: {p.name}</span>
        </Link>
      </div>
    </article>
  );
}
