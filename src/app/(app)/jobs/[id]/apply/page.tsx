import { getTranslations } from "next-intl/server";
import { ApplyView } from "@/components/applications/ApplyView";

export async function generateMetadata() {
  const t = await getTranslations("apply");
  return { title: t("title") };
}

export default async function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <ApplyView id={id} />
    </section>
  );
}
