import { useLocale, useTranslations } from "next-intl";
import { Logo } from "@/components/shared/Logo";
import { LocaleToggle } from "@/components/shared/LocaleToggle";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/types";

export function LandingFooter() {
  const t = useTranslations("footer");
  const locale = useLocale() as Locale;
  const tLanding = useTranslations("landing");

  return (
    <footer className="mt-8 border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm sm:px-6">
        <div className="space-y-2">
          <Logo animated={false} />
          <p className="max-w-xs text-muted-foreground">{t("tagline")}</p>
        </div>
        <div className="flex items-center gap-2 sm:hidden">
          <LocaleToggle />
          <ThemeToggle />
        </div>
        <div className="space-y-1 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {siteConfig.name[locale]}. {t("rights")}
          </p>
          <p>{tLanding("footerNote")}</p>
        </div>
      </div>
    </footer>
  );
}
