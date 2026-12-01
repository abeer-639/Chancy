import { getTranslations } from "next-intl/server";
import { ProfileView } from "@/components/profile/ProfileView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("profile") };
}

export default function ProfilePage() {
  return <ProfileView />;
}
