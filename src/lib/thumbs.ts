import "server-only";
import type { Product } from "@/data/products";
import { renderThumb } from "./thumb-art";

/**
 * A product's artwork as an inline data URI. Used only for above-the-fold (LCP) images so they
 * paint with the first frame instead of waiting on a separate request.
 */
export const thumbDataUri = (p: Product) => `data:image/svg+xml;base64,${Buffer.from(renderThumb(p)).toString("base64")}`;
