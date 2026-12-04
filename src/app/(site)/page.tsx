import { getTranslations } from "next-intl/server";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingHero } from "@/components/landing/LandingHero";
import { Features, FinalCta, ForCompanies, HowItWorks } from "@/components/landing/LandingSections";

export async function generateMetadata() {
  const t = await getTranslations("landing");
  return { title: { absolute: t("metaTitle") } };
}

export default async function LandingPage() {
  const t = await getTranslations("landing");

  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="bg-popover sr-only z-[60] rounded-lg px-4 py-2 focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t("skip")}
      </a>
      <LandingHeader />
      <main id="main-content" className="overflow-x-clip">
        <LandingHero />
        <HowItWorks />
        <Features />
        <ForCompanies />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
