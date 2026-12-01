import { getTranslations } from "next-intl/server";
import { WalletView } from "@/components/wallet/WalletView";

export async function generateMetadata() {
  const t = await getTranslations("nav");
  return { title: t("wallet") };
}

export default function WalletPage() {
  return <WalletView />;
}
