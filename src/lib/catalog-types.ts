export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  /** A set of products sold together ("Combos" in the admin). */
  isKit: boolean;
  featured: boolean;
  price: number;
  /** Only when it's higher than the price. */
  mrp?: number;
  description: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
};

/** "20% off" compared with the MRP, or 0. */
export const discountOf = (p: Pick<Product, "price" | "mrp">) => (p.mrp ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);
