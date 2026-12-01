import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import "@fontsource-variable/cairo";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { listAvailableImages } from "@/lib/available-images";
import { THEME_STORAGE_KEY } from "@/lib/constants";
import { AssetsProvider } from "@/components/media/AssetsProvider";
import { AppStoreProvider } from "@/store/AppStoreProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { AppToaster } from "@/components/shared/AppToaster";
import { DirectionProvider } from "@/components/shared/DirectionProvider";
import type { Locale } from "@/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  const name = siteConfig.name[locale];
  return {
    title: { default: name, template: `%s | ${name}` },
    description: siteConfig.description[locale],
  };
}

// Runs before the first paint so a saved dark choice never flashes the light theme.
// Light is the default: without a saved "dark" value the page stays light.
const themeScript = `try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as Locale;
  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <MotionProvider>
            <DirectionProvider>
              <AssetsProvider available={listAvailableImages()}>
                <AppStoreProvider>{children}</AppStoreProvider>
              </AssetsProvider>
            </DirectionProvider>
            <AppToaster />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
