import { getTranslations } from "next-intl/server";
import { FavoritesView } from "@/components/jobs/FavoritesView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("favorites") };
}

export default function FavoritesPage() {
  return <FavoritesView />;
}
