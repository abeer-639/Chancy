"use client";

import { animate, m, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useLocale } from "next-intl";
import { useEffect } from "react";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/types";

interface CountUpProps {
  value: number;
  className?: string;
  duration?: number;
}

/** Animates between numbers (0 → value on mount, old → new on change). */
export function CountUp({ value, className, duration = 0.9 }: CountUpProps) {
  const locale = useLocale() as Locale;
  const reduce = useReducedMotion();
  const motionValue = useMotionValue(reduce ? value : 0);
  const text = useTransform(motionValue, (v) => formatNumber(Math.round(v), locale));

  useEffect(() => {
    if (reduce) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, { duration, ease: "easeOut" });
    return () => controls.stop();
  }, [motionValue, value, reduce, duration]);

  return <m.span className={className}>{text}</m.span>;
}
