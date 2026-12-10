"use client";

import { useStore } from "@/components/store/StoreProvider";
import { formatPrice, inr } from "@/lib/site";

/** Totals are always charged in INR; USD visitors also see an approximate conversion. */
export function OrderSummary({
  gstPercent,
  subtotal,
  tax,
  total,
  children,
}: {
  gstPercent: number;
  subtotal: number;
  tax: number;
  total: number;
  children?: React.ReactNode;
}) {
  const { currency, usdRate } = useStore();
  return (
    <section aria-labelledby="summary-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id="summary-title" className="text-lg font-semibold text-ink">
        Order Summary
      </h2>
      <dl className="mt-4 space-y-3 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-body">Subtotal</dt>
          <dd className="text-ink">{inr(subtotal)}</dd>
        </div>
        {gstPercent > 0 && (
          <div className="flex justify-between">
            <dt className="text-body">GST ({gstPercent}%)</dt>
            <dd className="text-ink">{inr(tax)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
          <dt className="text-ink">Total</dt>
          <dd className="text-brand-600">{inr(total)}</dd>
        </div>
        {currency === "USD" && (
          <div className="flex justify-between text-sm">
            <dt className="text-body">Approx. in USD</dt>
            <dd className="text-body">≈ {formatPrice(total, "USD", usdRate)}</dd>
          </div>
        )}
      </dl>
      {currency === "USD" && <p className="mt-2 text-xs leading-5 text-muted">You will be charged in INR. Your bank converts the amount at its own rate.</p>}
      {children}
    </section>
  );
}
