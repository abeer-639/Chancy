"use client";

import { createContext, useContext, useMemo } from "react";

type IsAvailable = (src: string) => boolean;

const AssetsContext = createContext<IsAvailable>(() => false);

export function AssetsProvider({ available, children }: { available: string[]; children: React.ReactNode }) {
  const isAvailable = useMemo<IsAvailable>(() => {
    const files = new Set(available);
    return (src) => (src.startsWith("/images/") ? files.has(src) : true);
  }, [available]);

  return <AssetsContext.Provider value={isAvailable}>{children}</AssetsContext.Provider>;
}

export function useImageAvailable() {
  return useContext(AssetsContext);
}
