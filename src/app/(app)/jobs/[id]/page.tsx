import { getTranslations } from "next-intl/server";
import { JobDetails } from "@/components/jobs/JobDetails";

export async function generateMetadata() {
  const t = await getTranslations("job");
  return { title: t("title") };
}

export default async function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <JobDetails id={id} />
    </section>
  );
}
