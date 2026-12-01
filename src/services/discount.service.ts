import { SUBSCRIPTION_PRICE_USD } from "@/lib/constants";
import type { ServiceContext } from "./context";
import { ServiceError } from "./errors";
import { simulate } from "./simulate";

export interface PriceQuote {
  base: number;
  final: number;
  percentOff: number;
  code?: string;
}

export function createDiscountService({ getState }: ServiceContext) {
  return {
    /** Returns the price before and after the code. Throws `invalid_discount` for unknown codes. */
    quote(code?: string) {
      return simulate<PriceQuote>(() => {
        const base = SUBSCRIPTION_PRICE_USD;
        const trimmed = code?.trim().toUpperCase();
        if (!trimmed) return { base, final: base, percentOff: 0 };

        const match = getState().discountCodes.find((c) => c.code === trimmed);
        if (!match) throw new ServiceError("invalid_discount");
        return {
          base,
          final: Math.round(base * (100 - match.percentOff)) / 100,
          percentOff: match.percentOff,
          code: match.code,
        };
      });
    },
  };
}
