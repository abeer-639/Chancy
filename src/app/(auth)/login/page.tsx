import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { Logo } from "@/components/shared/Logo";
import { LocaleToggle } from "@/components/shared/LocaleToggle";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/types";

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return { title: t("loginTitle") };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const t = await getTranslations("auth");
  const locale = (await getLocale()) as Locale;
  const { mode } = await searchParams;

  return (
    <div className="relative min-h-dvh">
      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/" className="rounded-lg">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          <ThemeToggle />
        </div>
      </header>
      <main id="main-content" className="grid place-items-center px-4 pb-16 pt-4">
        <div className="glass w-full max-w-md space-y-7 rounded-3xl p-6 sm:p-8">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-glow">{t("welcome", { name: siteConfig.name[locale] })}</h1>
            <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
          </div>
          <AuthPanel initialMode={mode === "signup" ? "signup" : "login"} />
          <p className="text-center text-xs text-muted-foreground">{t("demoNote")}</p>
        </div>
      </main>
    </div>
  );
}
