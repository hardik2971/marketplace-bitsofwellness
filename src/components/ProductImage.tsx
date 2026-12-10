import Image from "next/image";
import { Package } from "lucide-react";

type Props = { src?: string; alt: string; sizes: string; eager?: boolean; className?: string };

/** A product photo on white, shown whole (packs are tall, kits are wide). Fills its parent. */
export function ProductImage({ src, alt, sizes, eager = false, className = "" }: Props) {
  if (!src) {
    return (
      <span className="absolute inset-0 flex items-center justify-center bg-brand-50 text-brand-300">
        <Package aria-hidden="true" className="size-1/4" strokeWidth={1.2} />
        {alt && <span className="sr-only">{alt}</span>}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      quality={75}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className={`object-contain ${className}`}
    />
  );
}
