import { getTranslations } from "next-intl/server";
import { StartupsView } from "@/components/jobs/StartupsView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("startups") };
}

export default function StartupsPage() {
  return <StartupsView />;
}
