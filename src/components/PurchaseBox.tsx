"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ShoppingCart, Truck } from "lucide-react";
import type { Delivery } from "@/lib/pricing";
import { inr } from "@/lib/site";
import { QtyPicker } from "./QtyPicker";
import { useStore } from "./store/StoreProvider";
import { PENDING_KEY } from "./store/pending";

type Props = { id: number; slug: string; name: string; price: number; mrp?: number; delivery: Delivery };

export function PurchaseBox({ id, slug, name, price, mrp, delivery }: Props) {
  const router = useRouter();
  const { ready, userName, addToCart } = useStore();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);

  const act = (action: "cart" | "buy") => {
    if (!userName) {
      // Remember the choice; it is added to the cart automatically right after login/registration.
      try {
        sessionStorage.setItem(PENDING_KEY, JSON.stringify({ id, qty }));
      } catch {
        /* ignore */
      }
      const next = action === "buy" ? "/checkout" : "/cart";
      router.push(`/login?next=${encodeURIComponent(next)}&reason=${action}`);
      return;
    }
    addToCart(id, qty);
    if (action === "buy") {
      setBusy(true);
      router.push("/checkout");
    } else setAdded(true);
  };

  return (
    <div className="rounded-2xl border border-line bg-white">
      <div className="space-y-5 p-5 sm:p-6">
        <div>
          <p className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold text-brand-600">{inr(price)}</span>
            {mrp && (
              <s className="text-lg text-muted">
                <span className="sr-only">MRP </span>
                {inr(mrp)}
              </s>
            )}
          </p>
          <p className="mt-1 text-sm text-muted">Includes all taxes</p>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[15px] font-medium text-ink">Quantity</span>
          <QtyPicker
            qty={qty}
            name={name}
            onChange={(n) => {
              setQty(n);
              setAdded(false);
            }}
          />
        </div>
        <p className="flex items-start gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm leading-5 text-brand-800">
          <Truck aria-hidden="true" className="size-5 shrink-0" />
          {delivery.charge > 0 ? `Delivery ${inr(delivery.charge)}. Free on orders of ${inr(delivery.freeAbove)} or more.` : "Free delivery"}
        </p>
      </div>

      <div className="space-y-3 border-t border-line p-5 sm:p-6">
        <p className="flex items-center justify-between">
          <span className="text-base font-semibold text-ink">Total:</span>
          <output aria-live="polite" className="text-2xl font-semibold text-ink">
            {inr(price * qty)}
          </output>
        </p>
        {added ? (
          <div className="flex gap-2">
            <p role="status" className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-50 py-3 text-sm font-semibold text-brand-800">
              <Check aria-hidden="true" className="size-5" /> Added to cart
            </p>
            <Link href="/cart" prefetch={false} className="btn-outline flex-1 py-3 text-base">
              View Cart
            </Link>
          </div>
        ) : (
          <button type="button" onClick={() => act("cart")} disabled={busy} className="btn-outline w-full py-3 text-base disabled:opacity-60">
            <ShoppingCart aria-hidden="true" className="size-5" />
            Add to Cart
          </button>
        )}
        <button type="button" onClick={() => act("buy")} disabled={busy} className="btn-dark w-full py-3 text-base disabled:opacity-60">
          Buy Now
        </button>
        {!userName && ready && (
          <p className="text-center text-sm text-body">
            <Link href={`/login?next=${encodeURIComponent(`/products/${slug}`)}`} className="font-semibold text-brand-600 underline underline-offset-2">
              Log in
            </Link>{" "}
            or{" "}
            <Link href={`/register?next=${encodeURIComponent(`/products/${slug}`)}`} className="font-semibold text-brand-600 underline underline-offset-2">
              create an account
            </Link>{" "}
            to purchase.
          </p>
        )}
        <p className="text-center text-sm leading-5 text-muted">Secure checkout by Razorpay: UPI, cards and net banking</p>
      </div>
    </div>
  );
}
