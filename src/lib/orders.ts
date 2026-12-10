import "server-only";
import { admin } from "./admin-api";
import { sessionToken } from "./auth";

export type OrderItem = { productId: number; slug: string; name: string; qty: number; price: number; total: number };

export type Order = {
  id: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  paymentStatus: "PENDING" | "PAID" | "REFUNDED";
  status: "NEW" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  name: string;
  phone: string;
  address: string;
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
