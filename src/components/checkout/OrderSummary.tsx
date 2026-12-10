import { inr } from "@/lib/site";

export function OrderSummary({ subtotal, delivery, total, children }: { subtotal: number; delivery: number; total: number; children?: React.ReactNode }) {
  return (
    <section aria-labelledby="summary-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id="summary-title" className="text-lg font-semibold text-ink">
        Order Summary
      </h2>
      <dl className="mt-4 space-y-3 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-body">Items</dt>
          <dd className="text-ink">{inr(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-body">Delivery</dt>
          <dd className="text-ink">{delivery ? inr(delivery) : "Free"}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
          <dt className="text-ink">Total</dt>
          <dd className="text-brand-600">{inr(total)}</dd>
        </div>
      </dl>
      <p className="mt-1 text-sm text-muted">Includes all taxes</p>
      {children}
    </section>
  );
}
