"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALE_COOKIE } from "@/lib/constants";
import { setCookie } from "@/lib/cookies";
import { cn } from "@/lib/utils";

/** Switches between Arabic (default) and English. The choice is saved in a cookie so the server renders the right language. */
export function LocaleToggle({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = locale === "ar" ? "en" : "ar";

  const onClick = () => {
    setCookie(LOCALE_COOKIE, next, 365);
    startTransition(() => router.refresh());
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-label={t("switchLanguage")}
      className={cn(
        "glass inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-[transform,border-color] duration-200 hover:-translate-y-px hover:border-aurora/50 active:translate-y-0 active:scale-[0.97] disabled:opacity-60",
        className,
      )}
    >
      <Languages className="size-4 text-aurora" aria-hidden="true" />
      <span lang={next}>{next === "en" ? "English" : "العربية"}</span>
    </button>
  );
}
