import type { Product } from "./catalog-types";

/** Most of one product in one order. The admin allows the same. */
export const MAX_QTY = 20;

/** What the cart and checkout need to show prices. The admin works out the real charge again. */
export type Shop = {
  products: Pick<Product, "id" | "slug" | "name" | "image" | "price">[];
  delivery: Delivery;
};

/** Delivery is free from `freeAbove` rupees, otherwise `charge`. */
export type Delivery = { freeAbove: number; charge: number };

export const shopOf = (c: { products: Product[]; delivery: Delivery }): Shop => ({
  products: c.products.map(({ id, slug, name, image, price }) => ({ id, slug, name, image, price })),
  delivery: c.delivery,
});

export function totals(subtotal: number, d: Delivery) {
  const delivery = subtotal === 0 || subtotal >= d.freeAbove ? 0 : d.charge;
  return { subtotal, delivery, total: subtotal + delivery };
}
