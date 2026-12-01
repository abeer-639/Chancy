import Link from "next/link";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/shared/Logo";
import { LocaleToggle } from "@/components/shared/LocaleToggle";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { HeaderActions } from "./LandingActions";

const ANCHORS = [
  { href: "#how", key: "navHow" },
  { href: "#features", key: "navFeatures" },
  { href: "#companies", key: "navCompanies" },
] as const;

export function LandingHeader() {
  const t = useTranslations("landing");

  return (
    <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="rounded-lg">
          <Logo />
        </Link>

        <nav aria-label={t("navLabel")} className="hidden items-center gap-6 text-sm md:flex">
          {ANCHORS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {t(item.key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LocaleToggle className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          <HeaderActions />
        </div>
      </div>
    </header>
  );
}
