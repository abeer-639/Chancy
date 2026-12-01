import { getTranslations } from "next-intl/server";
import { HomeHero } from "@/components/jobs/HomeHero";
import { JobsFeed } from "@/components/jobs/JobsFeed";
import { Reveal } from "@/components/motion/Reveal";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("jobs") };
}

export default function JobsPage() {
  return (
    <section className="mx-auto w-full max-w-5xl space-y-10 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <Reveal>
        <HomeHero />
      </Reveal>
      <JobsFeed />
    </section>
  );
}
