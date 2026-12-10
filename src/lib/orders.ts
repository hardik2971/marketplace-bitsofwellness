import "server-only";
import { admin } from "./admin-api";
import { sessionToken } from "./auth";

export type OrderItem = {
  slug: string;
  name: string;
  license: "regular" | "extended";
  plan: string;
  planName: string;
  licensePrice: number;
  planPrice: number;
  total: number;
  /** Only on paid orders, once the files' link is set in the admin. */
  downloadUrl: string | null;
};

export type Order = {
  id: string;
  items: OrderItem[];
  subtotal: number;
  gstPercent: number;
  tax: number;
  total: number;
  paymentStatus: "PENDING" | "PAID" | "REFUNDED";
  status: "NEW" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  email: string;
  customerNote: string;
  invoiceUrl: string | null;
  createdAt: string;
};

export async function listOrders() {
  const r = await admin<{ orders: Order[] }>("/market/orders", { token: await sessionToken() });
  if (!r.ok) throw new Error(r.error);
  return r.data.orders;
}

/** One of the signed-in customer's orders, with its payment checked with Razorpay. */
export async function findOrder(id: string) {
  const r = await admin<{ order: Order }>(`/market/orders/${encodeURIComponent(id)}`, { token: await sessionToken() });
  if (r.ok) return r.data.order;
  if (r.status === 404 || r.status === 401) return null;
  throw new Error(r.error);
}
