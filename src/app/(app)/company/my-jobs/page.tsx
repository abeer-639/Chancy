import { getTranslations } from "next-intl/server";
import { MyJobsView } from "@/components/company/MyJobsView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("myJobs") };
}

export default function MyJobsPage() {
  return <MyJobsView />;
}
