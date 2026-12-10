import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CircleAlert, CircleCheck } from "lucide-react";
import { currentUser } from "@/lib/auth";
import { findOrder } from "@/lib/orders";
import { OrderCard } from "@/components/account/OrderCard";

export const metadata: Metadata = {
  title: "Your Order",
  robots: { index: false, follow: false },
};

/** Where Razorpay returns the customer. The order's real payment state is checked each time. */
export default async function OrderSuccessPage({ searchParams }: PageProps<"/order-success">) {
  const { id } = await searchParams;
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(typeof id === "string" ? `/order-success?id=${encodeURIComponent(id)}` : "/account")}`);
  const order = typeof id === "string" ? await findOrder(id) : null;
  if (!order) redirect("/account");

  const paid = order.paymentStatus === "PAID";
  const unpaid = order.paymentStatus === "PENDING" && order.status !== "CANCELLED";
  const Icon = paid ? CircleCheck : CircleAlert;

  return (
    <section className="bg-soft py-12 lg:py-16">
      <div className="container-x max-w-3xl">
        <div className="rounded-2xl border border-line bg-white p-6 text-center sm:p-10">
          <Icon aria-hidden="true" className={`mx-auto size-16 ${paid ? "text-brand-600" : "text-accent-600"}`} strokeWidth={1.5} />
          <h1 className="mt-4 text-2xl font-semibold text-ink sm:text-3xl">
            {paid ? `Thank you, ${user.firstName}! Your order is confirmed.` : unpaid ? "Your payment isn't complete yet" : "This order is closed"}
          </h1>
          <p className="mt-3 text-base leading-7 text-body">
            {paid ? (
              <>
                We&apos;ve received your payment. You can follow the delivery and download your invoice below, or any time in{" "}
                <strong className="font-semibold text-ink">My Account</strong>.
              </>
            ) : unpaid ? (
              "Your order is saved. Use the Pay button below to finish. If you have just paid, refresh this page in a minute."
            ) : (
              "Contact us if you have a question about it."
            )}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/account#orders" className={paid ? "btn-primary" : "btn-outline px-5 py-3"}>
              View My Orders
            </Link>
            <Link href="/products" className="btn-outline px-5 py-3">
              Continue Shopping
            </Link>
          </div>
        </div>
        <div className="mt-6">
          <OrderCard order={order} headingLevel="h2" />
        </div>
      </div>
    </section>
  );
}
