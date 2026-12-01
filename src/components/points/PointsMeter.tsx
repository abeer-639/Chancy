"use client";

import { m } from "framer-motion";
import { Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CountUp } from "@/components/motion/CountUp";
import { MONTHLY_POINTS } from "@/lib/constants";
import { formatDate, formatNumber, getNextPeriodStart } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/store/AppStoreProvider";
import type { Locale } from "@/types";

export function PointsMeter({ className }: { className?: string }) {
  const t = useTranslations("points");
  const locale = useLocale() as Locale;
  const user = useCurrentUser();

  if (user?.role !== "seeker" || !user.points) return null;

  const balance = user.points.balance;
  const ratio = Math.min(balance / MONTHLY_POINTS, 1);
  const empty = balance === 0;
  // Points added from the wallet can lift the balance above the monthly amount.
  const bonus = Math.max(balance - MONTHLY_POINTS, 0);
  const renewal = formatDate(getNextPeriodStart().toISOString(), locale);

  return (
    <div className={cn("glass space-y-3 rounded-2xl p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <Zap className={cn("size-4", empty ? "text-ember" : "text-aurora")} aria-hidden="true" />
          {t("label")}
        </span>
        <span className="text-sm tabular-nums text-muted-foreground">
          <CountUp value={balance} className="text-base font-bold text-foreground" />
          {bonus > 0 ? null : <> / {formatNumber(MONTHLY_POINTS, locale)}</>}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={t("ariaLabel")}
        aria-valuemin={0}
        aria-valuemax={MONTHLY_POINTS}
        aria-valuenow={balance}
        className="soft-well h-2.5 overflow-hidden rounded-full"
      >
        <m.div
          className={cn(
            "h-full rounded-full",
            empty ? "bg-ember" : "bg-linear-to-r from-aurora to-nebula shadow-[0_0_14px_var(--aurora)]",
          )}
          initial={{ width: 0 }}
          animate={{ width: `${ratio * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {empty ? t("empty", { date: renewal }) : t("renews", { date: renewal })}
        {bonus > 0 ? ` ${t("bonus", { count: formatNumber(bonus, locale) })}` : null}
      </p>
    </div>
  );
}
