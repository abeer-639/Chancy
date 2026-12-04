"use client";

import { m } from "framer-motion";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

interface EntranceProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li";
}

interface SlideInProps extends EntranceProps {
  from: "start" | "end";
}

const EASE = [0.22, 1, 0.36, 1] as const;
const DISTANCE = 48;

export function SlideIn({ children, className, delay = 0, as = "div", from }: SlideInProps) {
  const isRtl = useLocale() === "ar";
  const fromRight = (from === "start") === isRtl;
  const Tag = as === "li" ? m.li : m.div;
  return (
    <Tag
      className={cn(className)}
      initial={{ opacity: 0, x: fromRight ? DISTANCE : -DISTANCE }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

export function FadeIn({ children, className, delay = 0, as = "div" }: EntranceProps) {
  const Tag = as === "li" ? m.li : m.div;
  return (
    <Tag
      className={cn(className)}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}
