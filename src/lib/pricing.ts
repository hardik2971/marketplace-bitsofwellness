import type { Product } from "@/data/products";
import type { Plan } from "@/data/installation";

export type License = "regular" | "extended";

/** What the cart and checkout need to show prices. The admin works out the real charge again. */
export type Shop = {
  products: Pick<Product, "slug" | "name" | "title" | "image" | "price" | "extendedPrice">[];
  plans: Pick<Plan, "key" | "name" | "price">[];
  gstPercent: number;
};

export const shopOf = (c: { products: Product[]; plans: Plan[]; gstPercent: number }): Shop => ({
  products: c.products.map(({ slug, name, title, image, price, extendedPrice }) => ({ slug, name, title, image, price, extendedPrice })),
  plans: c.plans.map(({ key, name, price }) => ({ key, name, price })),
  gstPercent: c.gstPercent,
});

/** What a cart line costs. Returns null for products and plans no longer on sale. */
export function priceLine(shop: Shop, slug: string, license: License, planKey: string) {
  const product = shop.products.find((p) => p.slug === slug);
  if (!product) return null;
  const plan = planKey === "none" ? undefined : shop.plans.find((x) => x.key === planKey);
  if (planKey !== "none" && !plan) return null;
  const licensePrice = license === "extended" ? product.extendedPrice : product.price;
  const planPrice = plan?.price ?? 0;
  return { product, plan, licensePrice, planPrice, total: licensePrice + planPrice };
}

export function totals(subtotal: number, gstPercent: number) {
  const tax = Math.round((subtotal * gstPercent) / 100);
  return { subtotal, tax, total: subtotal + tax };
}
