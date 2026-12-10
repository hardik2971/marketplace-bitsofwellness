import { getCatalog } from "@/lib/catalog";
import { renderThumb } from "@/lib/thumb-art";

/** Cover artwork for products without a photo: /thumbs/<slug>.svg */
export async function GET(_req: Request, ctx: RouteContext<"/thumbs/[file]">) {
  const { file } = await ctx.params;
  const { products } = await getCatalog();
  const product = products.find((p) => `${p.slug}.svg` === file);
  if (!product) return new Response("Not found", { status: 404 });
  return new Response(renderThumb(product), {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" },
  });
}
