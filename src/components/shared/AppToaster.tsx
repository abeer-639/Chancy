"use client";

import { useLocale } from "next-intl";
import { Toaster } from "sonner";
import { useIsDark } from "@/lib/theme";

export function AppToaster() {
  const dark = useIsDark();
  const dir = useLocale() === "ar" ? "rtl" : "ltr";
  return (
    <Toaster
      theme={dark ? "dark" : "light"}
      position="bottom-center"
      dir={dir}
      toastOptions={{
        style: {
          background: "var(--popover)",
          color: "var(--popover-foreground)",
          border: "1px solid var(--line)",
          fontFamily: "var(--font-sans)",
        },
      }}
    />
  );
}
