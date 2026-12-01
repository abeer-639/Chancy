"use client";

import { Lock, Rocket, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageShell } from "@/components/layout/PageShell";
import { useCurrentUser } from "@/store/AppStoreProvider";
import { JobsFeed } from "./JobsFeed";

/** Beginner-only jobs. Experienced seekers see them locked; beginners and companies see them open. */
export function StartupsView() {
  const t = useTranslations("nav");
  const tPage = useTranslations("startups");
  const user = useCurrentUser();
  if (!user) return null;

  const lockedForUser = user.role === "seeker" && !user.isBeginner;
  const note = lockedForUser ? tPage("lockedNote") : user.role === "company" ? tPage("companyNote") : tPage("beginnerNote");
  const Icon = lockedForUser ? Lock : user.role === "company" ? Rocket : Sparkles;

  return (
    <PageShell title={t("startups")} description={tPage("description")}>
      <div className="space-y-8">
        <p className="soft-well flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed text-muted-foreground">
          <Icon className="mt-0.5 size-5 shrink-0 text-aurora" aria-hidden="true" />
          {note}
        </p>
        <JobsFeed beginnerOnly title={tPage("listTitle")} />
      </div>
    </PageShell>
  );
}
