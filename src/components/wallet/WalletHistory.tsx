"use client";

import { m } from "framer-motion";
import { Banknote, ListChecks, Repeat2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatMoney, formatNumber, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Locale, WalletEntry } from "@/types";

const ICONS = { task: ListChecks, points: Repeat2, withdrawal: Banknote } as const;

/** Every movement in the wallet, newest first: rewards in, points conversions and withdrawal requests out. */
export function WalletHistory({ entries }: { entries: WalletEntry[] }) {
  const t = useTranslations("wallet");
  const tTasks = useTranslations("tasks");
  const locale = useLocale() as Locale;

  if (entries.length === 0)
    return <p className="soft-well rounded-2xl p-4 text-sm text-muted-foreground">{t("historyEmpty")}</p>;

  const title = (entry: WalletEntry) => {
    if (entry.kind === "task")
      return t("history.task", { task: entry.taskId ? tTasks(`items.${entry.taskId}.title`) : "" });
    if (entry.kind === "points") return t("history.points", { points: formatNumber(entry.points ?? 0, locale) });
    return t("history.withdrawal", { method: entry.method ? t(`methods.${entry.method}`) : "" });
  };

  return (
    <ul className="space-y-2">
      {entries.map((entry, index) => {
        const Icon = ICONS[entry.kind];
        const positive = entry.amount > 0;
        return (
          <m.li
            key={entry.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04, ease: "easeOut" }}
            className="soft-well flex items-center gap-3 rounded-2xl px-4 py-3"
          >
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-xl bg-muted",
                positive ? "text-aurora" : "text-muted-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{title(entry)}</p>
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                <span>{formatRelative(entry.at, locale)}</span>
                {entry.kind === "withdrawal" ? (
                  <span className="rounded-full bg-gold px-2 py-0.5 font-medium text-[#17393b]">
                    {t("history.processing")}
                  </span>
                ) : null}
              </p>
            </div>
            <bdi
              dir="ltr"
              className={cn("text-sm font-semibold tabular-nums", positive ? "text-aurora" : "text-foreground")}
            >
              {positive ? "+" : "−"}
              {formatMoney(Math.abs(entry.amount))}
            </bdi>
          </m.li>
        );
      })}
    </ul>
  );
}
