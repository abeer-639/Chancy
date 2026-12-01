"use client";

import { createContext, useContext, useMemo } from "react";

type IsAvailable = (src: string) => boolean;

const AssetsContext = createContext<IsAvailable>(() => false);

/** Receives the list of files that really exist under public/images (see lib/available-images.ts). */
export function AssetsProvider({ available, children }: { available: string[]; children: React.ReactNode }) {
  const isAvailable = useMemo<IsAvailable>(() => {
    const files = new Set(available);
    // Only our own /images files can be missing; data: URLs and other sources are used as they are.
    return (src) => (src.startsWith("/images/") ? files.has(src) : true);
  }, [available]);

  return <AssetsContext.Provider value={isAvailable}>{children}</AssetsContext.Provider>;
}

export function useImageAvailable() {
  return useContext(AssetsContext);
}
