"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { setTheme, useIsDark } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const dark = useIsDark();
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        "glass inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-[transform,border-color] duration-200 hover:-translate-y-px hover:border-aurora/50 active:translate-y-0 active:scale-[0.97]",
        className,
      )}
    >
      <Icon className="size-4 text-aurora" aria-hidden="true" />
      <span>{dark ? t("themeToLight") : t("themeToDark")}</span>
    </button>
  );
}
