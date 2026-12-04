"use client";

import { useLocale } from "next-intl";
import { useId } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

interface LogoMarkProps {
  className?: string;
  animated?: boolean;
}

export function LogoMark({ className, animated = true }: LogoMarkProps) {
  const gradientId = useId().replace(/:/g, "");
  const waves = [
    { d: "M3 9 C10 1 16 17 24 9 S38 1 45 9", opacity: 1, delay: "0s" },
    { d: "M3 20 C10 12 16 28 24 20 S38 12 45 20", opacity: 0.85, delay: "-1.5s" },
    { d: "M3 31 C10 23 16 39 24 31 S38 23 45 31", opacity: 0.7, delay: "-3s" },
  ];

  return (
    <svg viewBox="0 0 48 40" fill="none" aria-hidden="true" className={cn("h-8 w-auto", className)}>
      <defs>
        <linearGradient id={gradientId} x1="3" y1="0" x2="45" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: "var(--mint-leaf)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--mint-leaf) 55%, var(--stormy-teal))" }} />
        </linearGradient>
      </defs>
      <g stroke={`url(#${gradientId})`} strokeWidth="3.4" strokeLinecap="round">
        {waves.map((wave) => (
          <path
            key={wave.d}
            d={wave.d}
            opacity={wave.opacity}
            className={animated ? "logo-wave" : undefined}
            style={animated ? { animationDelay: wave.delay } : undefined}
          />
        ))}
      </g>
    </svg>
  );
}

interface LogoProps {
  className?: string;
  size?: "md" | "lg";
  animated?: boolean;
}

export function Logo({ className, size = "md", animated = true }: LogoProps) {
  const locale = useLocale() as Locale;
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark animated={animated} className={size === "lg" ? "h-11" : "h-8"} />
      <span className={cn("font-bold tracking-tight", size === "lg" ? "text-3xl" : "text-xl")}>
        {siteConfig.name[locale]}
      </span>
    </span>
  );
}
