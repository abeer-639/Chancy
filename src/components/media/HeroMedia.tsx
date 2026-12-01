"use client";

import Image from "next/image";
import { HERO } from "@/config/hero";
import { cn } from "@/lib/utils";
import { useImageAvailable } from "./AssetsProvider";

interface HeroMediaProps {
  className?: string;
  /** Adds a gradient over the media so text stays readable and the image blends into the page. */
  scrim?: boolean;
}

/**
 * Background layer for a hero. Always paints the brand gradient, then hero-bg.webp on top when the file exists,
 * and the looping video above both when it is enabled in config/hero.ts and the file exists.
 */
export function HeroMedia({ className, scrim = false }: HeroMediaProps) {
  const isAvailable = useImageAvailable();
  const hasImage = isAvailable(HERO.image);
  const hasVideo = HERO.videoEnabled && isAvailable(HERO.video);

  return (
    <div
      aria-hidden="true"
      className={cn("absolute inset-0 overflow-hidden bg-linear-to-br from-aurora/20 via-surface to-nebula/20", className)}
    >
      {hasImage ? <Image src={HERO.image} alt="" fill priority sizes="100vw" className="object-cover" /> : null}
      {hasVideo ? (
        <video
          className="absolute inset-0 size-full object-cover motion-reduce:hidden"
          src={HERO.video}
          poster={isAvailable(HERO.poster) ? HERO.poster : undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : null}
      {scrim && (hasImage || hasVideo) ? (
        <div className="from-obsidian/70 via-obsidian/45 to-obsidian absolute inset-0 bg-linear-to-b" />
      ) : null}
    </div>
  );
}
