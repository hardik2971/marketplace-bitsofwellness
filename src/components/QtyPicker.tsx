"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/lib/pricing";

export function QtyPicker({ qty, onChange, name }: { qty: number; onChange: (n: number) => void; name: string }) {
  const button = "inline-flex size-10 items-center justify-center text-ink hover:bg-brand-50 disabled:opacity-40";
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center overflow-hidden rounded-lg border border-line bg-white">
      <button type="button" aria-label="One less" disabled={qty <= 1} onClick={() => onChange(qty - 1)} className={button}>
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <output aria-live="polite" className="min-w-9 text-center text-base font-semibold text-ink">
        {qty}
      </output>
      <button type="button" aria-label="One more" disabled={qty >= MAX_QTY} onClick={() => onChange(qty + 1)} className={button}>
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
