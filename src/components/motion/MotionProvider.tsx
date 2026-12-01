"use client";

import { LazyMotion, MotionConfig } from "framer-motion";

// The animation features load in their own chunk after the first paint. Components use `m.*`, not `motion.*`.
const loadFeatures = () => import("./features").then((mod) => mod.default);

/** Makes every Framer Motion animation respect `prefers-reduced-motion`. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
