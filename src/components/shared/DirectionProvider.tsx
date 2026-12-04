"use client";

import { useLocale } from "next-intl";
import { Direction } from "radix-ui";

export function DirectionProvider({ children }: { children: React.ReactNode }) {
  const dir = useLocale() === "ar" ? "rtl" : "ltr";
  return <Direction.Provider dir={dir}>{children}</Direction.Provider>;
}
