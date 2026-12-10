"use client";

import Link from "next/link";
import { ArrowRight, LoaderCircle, ShieldCheck, ShoppingCart, Trash2, Truck } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import { QtyPicker } from "@/components/QtyPicker";
import { useStore } from "@/components/store/StoreProvider";
import { totals, type Shop } from "@/lib/pricing";
import { inr } from "@/lib/site";
import { OrderSummary } from "./OrderSummary";

/** The cart with today's prices. Products no longer on sale are left out. */
export function useCartLines(shop: Shop) {
  const { cart } = useStore();
  const lines = cart.flatMap(({ id, qty }) => {
    const product = shop.products.find((p) => p.id === id);
    return product ? [{ product, qty, total: product.price * qty }] : [];
  });
  return { lines, ...totals(lines.reduce((s, x) => s + x.total, 0), shop.delivery) };
}

export function CartView({ shop }: { shop: Shop }) {
  const { ready, removeFromCart, setQty } = useStore();
  const { lines, subtotal, delivery, total } = useCartLines(shop);

  if (!ready) {
    return (
      <p className="flex items-center justify-center gap-2 py-20 text-body">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> Loading your cart…
      </p>
    );
  }

  if (!lines.length) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
        <ShoppingCart aria-hidden="true" className="mx-auto size-12 text-brand-600" strokeWidth={1.5} />
        <p className="mt-4 text-xl font-semibold text-ink">Your cart is empty</p>
        <p className="mt-2 text-body">Browse our Herbalife products and kits to get started.</p>
        <Link href="/products" className="btn-primary mt-6">
          Browse Products <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      <section aria-labelledby="cart-items" className="rounded-2xl border border-line bg-white">
        <h2 id="cart-items" className="border-b border-line px-5 py-4 text-lg font-semibold text-ink">
          {lines.length} product{lines.length > 1 ? "s" : ""} in your cart
        </h2>
        <ul className="divide-y divide-line">
          {lines.map(({ product: p, qty, total: lineTotal }) => (
            <li key={p.id} className="flex gap-4 p-5">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-line bg-white sm:size-28">
                <ProductImage src={p.image} alt="" sizes="112px" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${p.slug}`} className="font-semibold text-ink hover:text-brand-600">
                  {p.name}
                </Link>
                <p className="mt-1 text-sm text-body">{inr(p.price)} each</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <QtyPicker qty={qty} name={p.name} onChange={(n) => setQty(p.id, n)} />
                    <button
                      type="button"
                      onClick={() => removeFromCart(p.id)}
                      className="inline-flex items-center gap-1.5 rounded-md py-1 text-sm font-medium text-red-700 hover:underline"
                    >
                      <Trash2 aria-hidden="true" className="size-4" /> Remove
                      <span className="sr-only"> {p.name}</span>
                    </button>
                  </div>
                  <p className="text-lg font-semibold text-ink">{inr(lineTotal)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-4 lg:sticky lg:top-24">
        <OrderSummary subtotal={subtotal} delivery={delivery} total={total}>
          {delivery > 0 && (
            <p className="mt-3 flex items-start gap-2 text-sm text-body">
              <Truck aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
              Add {inr(shop.delivery.freeAbove - subtotal)} more for free delivery.
            </p>
          )}
          <Link href="/checkout" prefetch={false} className="btn-dark mt-5 w-full py-3 text-base">
            Proceed to Checkout <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <Link href="/products" className="mt-3 block text-center text-sm font-medium text-brand-600 underline underline-offset-2">
            Continue shopping
          </Link>
        </OrderSummary>
        <p className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          <ShieldCheck aria-hidden="true" className="size-5 shrink-0" /> Secure checkout by Razorpay
        </p>
      </div>
    </div>
  );
}
