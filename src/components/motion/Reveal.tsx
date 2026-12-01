"use client";

import { m } from "framer-motion";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** Animate on mount instead of waiting to scroll into view (for content that is already on screen when the page opens). */
  immediate?: boolean;
}

/** Fade-in on scroll. Used for page headers, sections and cards. */
export function Reveal({ children, delay = 0, className, immediate = false }: RevealProps) {
  return (
    <m.div
      className={cn(className)}
      initial={{ opacity: 0, y: 14 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" } })}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}
