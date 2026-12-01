"use client";

import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "./EmptyState";

/**
 * Placeholder body for pages built in later phases.
 * Must be a Client Component: it passes an icon (a function) to EmptyState, and functions
 * cannot cross the Server -> Client boundary.
 */
export function ComingSoon() {
  const t = useTranslations("states");
  return <EmptyState icon={Sparkles} title={t("comingSoonTitle")} description={t("comingSoonDescription")} />;
}
