"use client";

import { AnimatePresence, m } from "framer-motion";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  base: number;
  final?: number;
  suffix?: string;
  className?: string;
}

/** Shows the price; when discounted, the old price is struck through and the new one animates in. */
export function PriceTag({ base, final = base, suffix, className }: PriceTagProps) {
  const discounted = final < base;

  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      {discounted ? (
        <span className="text-sm text-muted-foreground line-through decoration-ember/70"><bdi>{formatMoney(base)}</bdi></span>
      ) : null}
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={final}
          className={cn("text-3xl font-bold tabular-nums", discounted && "aurora-text")}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          <bdi>{formatMoney(final)}</bdi>
        </m.span>
      </AnimatePresence>
      {suffix ? <span className="text-sm text-muted-foreground">{suffix}</span> : null}
    </div>
  );
}
