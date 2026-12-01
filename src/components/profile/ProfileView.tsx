"use client";

import { useTranslations } from "next-intl";
import { PageShell } from "@/components/layout/PageShell";
import { useCurrentUser } from "@/store/AppStoreProvider";
import { CompanyProfileForm } from "./CompanyProfileForm";
import { SeekerProfileForm } from "./SeekerProfileForm";

export function ProfileView() {
  const t = useTranslations("nav");
  const tPage = useTranslations("profile");
  const user = useCurrentUser();
  if (!user) return null;

  return (
    <PageShell title={t("profile")} description={user.role === "company" ? tPage("companyDescription") : tPage("seekerDescription")}>
      <div className="glass max-w-3xl rounded-2xl p-5 sm:p-7">
        {/* key: a fresh form when the signed-in account changes */}
        {user.role === "company" ? <CompanyProfileForm key={user.id} user={user} /> : <SeekerProfileForm key={user.id} user={user} />}
      </div>
    </PageShell>
  );
}
