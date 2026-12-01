import { getTranslations } from "next-intl/server";
import { NewJobView } from "@/components/company/NewJobView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("newJob") };
}

export default function NewJobPage() {
  return <NewJobView />;
}
