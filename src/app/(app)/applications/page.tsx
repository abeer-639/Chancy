import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ApplicationsView } from "@/components/applications/ApplicationsView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("applications") };
}

export default function ApplicationsPage() {
  return (
    <Suspense>
      <ApplicationsView />
    </Suspense>
  );
}
