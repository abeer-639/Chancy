"use client";

import { useTranslations } from "next-intl";
import { useCurrentUser } from "@/store/AppStoreProvider";
import { getDisplayName } from "@/lib/user";

export function WelcomeBanner() {
  const t = useTranslations("home");
  const user = useCurrentUser();
  if (!user) return null;

  const name = getDisplayName(user);
  return (
    <div className="space-y-2">
      <h1 className="text-3xl font-bold tracking-tight text-glow sm:text-4xl">
        {user.role === "seeker" ? t("welcomeSeeker", { name }) : t("welcomeCompany", { name })}
      </h1>
      <p className="max-w-xl text-muted-foreground">
        {user.role === "seeker" ? t("subtitleSeeker") : t("subtitleCompany")}
      </p>
    </div>
  );
}
