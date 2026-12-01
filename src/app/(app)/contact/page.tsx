import { getTranslations } from "next-intl/server";
import { ContactView } from "@/components/contact/ContactView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("contact") };
}

export default function ContactPage() {
  return <ContactView />;
}
