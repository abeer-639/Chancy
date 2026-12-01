"use client";

import { Check, Clock, Film, Languages, ListChecks, PenLine, Palette, Star, ThumbsUp, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/PageShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { CountUp } from "@/components/motion/CountUp";
import { StaggerItem, StaggerList } from "@/components/motion/Stagger";
import { Button, buttonVariants } from "@/components/ui/button";
import { TASKS, TASK_CATEGORIES, type ChancyTask, type TaskCategory } from "@/data/tasks";
import { formatMoney, formatNumber } from "@/lib/format";
import { useTaskProgress, type TaskStatus } from "@/lib/task-progress";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/store/AppStoreProvider";
import type { Locale } from "@/types";

const CATEGORY_ICONS: Record<TaskCategory, LucideIcon> = {
  interaction: ThumbsUp,
  rating: Star,
  design: Palette,
  video: Film,
  writing: PenLine,
  translation: Languages,
};

interface TaskCardProps {
  task: ChancyTask;
  status?: TaskStatus;
  onChange: (status: TaskStatus | null) => void;
}

function TaskCard({ task, status, onChange }: TaskCardProps) {
  const t = useTranslations("tasks");
  const locale = useLocale() as Locale;
  const Icon = CATEGORY_ICONS[task.category];

  return (
    <StaggerItem>
      <div className="glass lift flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <span className="soft-well grid size-12 shrink-0 place-items-center rounded-2xl text-aurora">
          <Icon className="size-6" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
              {t(`categories.${task.category}`)}
            </span>
            {task.platform ? (
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                {t(`platforms.${task.platform}`)}
              </span>
            ) : null}
            {status ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium",
                  status === "submitted" ? "bg-aurora/15 text-aurora" : "bg-gold text-[#17393b]",
                )}
              >
                {status === "submitted" ? <Check className="size-3" aria-hidden="true" /> : null}
                {t(`status.${status}`)}
              </span>
            ) : null}
          </div>
          <h3 className="text-lg font-semibold">{t(`items.${task.id}.title`)}</h3>
          <p className="text-sm leading-7 text-muted-foreground">{t(`items.${task.id}.description`)}</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden="true" />
              {t("minutes", { count: formatNumber(task.minutes, locale) })}
            </span>
            <span>
              {t("reward")}:{" "}
              <bdi dir="ltr" className="font-semibold text-foreground">
                {formatMoney(task.reward)}
              </bdi>
            </span>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-stretch">
          {!status ? (
            <Button size="sm" onClick={() => onChange("accepted")}>
              {t("start")}
            </Button>
          ) : status === "accepted" ? (
            <>
              <Button size="sm" onClick={() => onChange("submitted")}>
                {t("submit")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
                {t("cancel")}
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </StaggerItem>
  );
}

/** Seeker-only catalog of small tasks (interactions, ratings, design, editing...). Progress is local to this browser. */
export function TasksView() {
  const t = useTranslations("tasks");
  const locale = useLocale() as Locale;
  const user = useCurrentUser();
  const [category, setCategory] = useState<TaskCategory | "all">("all");
  const { progress, setStatus } = useTaskProgress(user?.id ?? "");

  if (!user || user.role !== "seeker") return null;

  const visible = TASKS.filter((task) => category === "all" || task.category === category);
  const values = Object.values(progress);
  const accepted = values.filter((s) => s === "accepted").length;
  const submitted = values.filter((s) => s === "submitted").length;

  return (
    <PageShell title={t("title")} description={t("description")}>
      <div className="space-y-6">
        <p className="soft-well flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed text-muted-foreground">
          <ListChecks className="mt-0.5 size-5 shrink-0 text-aurora" aria-hidden="true" />
          {t("demoNote")}
        </p>

        <div className="glass lift flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Wallet className="size-5 text-aurora" aria-hidden="true" />
            {t("walletBalance")}:{" "}
            <bdi dir="ltr" className="text-base font-bold">
              $<CountUp value={user.wallet?.balance ?? 0} />
            </bdi>
          </p>
          <Link href="/wallet" className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}>
            {t("openWallet")}
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t("filterLabel")} className="flex flex-wrap gap-2">
            {(["all", ...TASK_CATEGORIES] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={category === key}
                onClick={() => setCategory(key)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-95",
                  category === key
                    ? "border-aurora bg-aurora text-obsidian"
                    : "border-line text-muted-foreground hover:border-aurora/50 hover:text-foreground",
                )}
              >
                {key === "all" ? t("all") : t(`categories.${key}`)}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {values.length
              ? t("progress", { accepted, submitted })
              : t("resultsCount", { n: visible.length, label: formatNumber(visible.length, locale) })}
          </p>
        </div>

        {visible.length === 0 ? (
          <EmptyState icon={ListChecks} title={t("emptyTitle")} description={t("emptyDescription")} />
        ) : (
          <StaggerList className="space-y-4">
            {visible.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                status={progress[task.id]}
                onChange={(status) => {
                  setStatus(task.id, status);
                  // The reward itself is paid by TaskRewardSync (mounted in the app shell); this is just the confirmation.
                  if (status === "submitted") toast.success(t("rewardAdded", { amount: formatMoney(task.reward) }));
                }}
              />
            ))}
          </StaggerList>
        )}
      </div>
    </PageShell>
  );
}
