import Link from "next/link";
import { FileText } from "lucide-react";
import type { Order } from "@/lib/orders";
import { inr } from "@/lib/site";
import { PayNow } from "./PayNow";

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

function badge(o: Order) {
  if (o.status === "CANCELLED") return { label: "Cancelled", good: false };
  if (o.paymentStatus === "REFUNDED") return { label: "Refunded", good: false };
  if (o.paymentStatus === "PENDING") return { label: "Payment pending", good: false };
  return { label: { NEW: "Order confirmed", PACKED: "Packed", SHIPPED: "Shipped", DELIVERED: "Delivered" }[o.status], good: true };
}

export function OrderCard({ order, headingLevel = "h3" }: { order: Order; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const { label, good } = badge(order);
  const paid = order.paymentStatus === "PAID" && order.status !== "CANCELLED";
  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-gray-50 px-5 py-4">
        <div>
          <H className="text-base font-semibold text-ink">Order {order.id}</H>
          <p className="text-sm text-body">{formatDate(order.createdAt)}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${good ? "bg-brand-50 text-brand-800" : "bg-accent-50 text-accent-700"}`}>{label}</span>
      </div>
      <ul className="divide-y divide-line">
        {order.items.map((it) => (
          <li key={it.productId} className="flex items-start justify-between gap-3 px-5 py-4">
            <p className="min-w-0">
              <Link href={`/products/${it.slug}`} className="font-medium text-ink hover:text-brand-600">
                {it.name}
              </Link>
              <span className="block text-sm text-body">
                {it.qty} × {inr(it.price)}
              </span>
            </p>
            <p className="font-semibold text-ink">{inr(it.total)}</p>
          </li>
        ))}
      </ul>
      {order.customerNote && (
        <p className="border-t border-line bg-brand-50 px-5 py-4 text-sm leading-6 break-words whitespace-pre-line text-ink">
          <strong className="block font-semibold">Message from our team</strong>
          {order.customerNote}
        </p>
      )}
      <p className="border-t border-line px-5 py-4 text-sm leading-6 text-body">
        <strong className="block font-semibold text-ink">Delivering to</strong>
        {order.name}, {order.phone}
        <br />
        {order.address}
      </p>
      <dl className="grid gap-2 border-t border-line px-5 py-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-body">Items</dt>
          <dd className="font-medium text-ink">{inr(order.subtotal)}</dd>
        </div>
        <div>
          <dt className="text-body">Delivery</dt>
          <dd className="font-medium text-ink">{order.delivery ? inr(order.delivery) : "Free"}</dd>
        </div>
        <div>
          <dt className="text-body">{paid ? "Total paid" : "Total"}</dt>
          <dd className="font-semibold text-brand-600">{inr(order.total)}</dd>
        </div>
      </dl>
      {order.invoiceUrl && (
        <div className="border-t border-line px-5 py-4">
          <a
            href={order.invoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 underline underline-offset-2"
          >
            <FileText aria-hidden="true" className="size-4" /> Download invoice (PDF)
          </a>
        </div>
      )}
      {order.paymentStatus === "PENDING" && order.status !== "CANCELLED" && (
        <PayNow orderId={order.id} total={order.total} className="border-t border-line px-5 py-4" />
      )}
    </article>
  );
}
