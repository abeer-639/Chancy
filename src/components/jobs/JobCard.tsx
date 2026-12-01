"use client";

import { m } from "framer-motion";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { JOBS_PAGE_SIZE } from "@/lib/constants";
import { formatRelative, formatSalaryRange } from "@/lib/format";
import { isJobLocked } from "@/lib/jobs";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/store/AppStoreProvider";
import type { Job, Locale } from "@/types";
import { FavoriteButton } from "./FavoriteButton";
import { FIELD_ICONS } from "./fieldIcons";
import { JobCover } from "./JobCover";

interface JobCardProps {
  job: Job;
  /** Position in the list; used to stagger the entrance within each batch of 4. */
  index: number;
}

export function JobCard({ job, index }: JobCardProps) {
  const t = useTranslations("jobCard");
  const tFields = useTranslations("fields");
  const locale = useLocale() as Locale;
  const user = useCurrentUser();
  const locked = isJobLocked(job, user);
  const FieldIcon = FIELD_ICONS[job.field];

  return (
    <m.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: (index % JOBS_PAGE_SIZE) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <article
        className={cn(
          "glass relative flex flex-col overflow-hidden rounded-2xl transition-colors sm:flex-row",
          !locked && "lift",
        )}
      >
        <JobCover src={job.imageUrl} field={job.field} className="h-40 shrink-0 sm:h-auto sm:w-56" />

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  <FieldIcon className="size-3.5" aria-hidden="true" />
                  {tFields(job.field)}
                </span>
                {job.isBeginnerFriendly ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-aurora/15 px-2.5 py-1 text-xs font-medium text-aurora">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    {t("beginner")}
                  </span>
                ) : null}
              </div>
              <h3 className="text-lg leading-snug font-semibold">
                {locked ? (
                  job.title
                ) : (
                  <Link
                    href={`/jobs/${job.id}`}
                    className="outline-none after:absolute after:inset-0 focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                  >
                    {job.title}
                  </Link>
                )}
              </h3>
              <p className="text-sm text-muted-foreground">{job.companyName}</p>
            </div>
            {!locked ? <FavoriteButton jobId={job.id} className="relative z-10" /> : null}
          </div>

          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{job.description}</p>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-1 text-sm">
            <span className="font-semibold tabular-nums">
              <bdi dir="ltr">{formatSalaryRange(job.salary)}</bdi>
            </span>
            <span className="flex items-center gap-4 text-muted-foreground">
              <span className="text-xs">{formatRelative(job.createdAt, locale)}</span>
              {!locked ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-aurora">
                  {t("viewDetails")}
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                </span>
              ) : null}
            </span>
          </div>
        </div>

        {locked ? (
          <div className="bg-obsidian/85 absolute inset-0 z-10 grid place-items-center px-6 text-center backdrop-blur-[3px]">
            <div className="max-w-xs space-y-2">
              <span className="soft-well mx-auto grid size-12 place-items-center rounded-2xl text-aurora">
                <Lock className="size-5" aria-hidden="true" />
              </span>
              <p className="font-semibold">{t("lockedTitle")}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{t("lockedHint")}</p>
            </div>
          </div>
        ) : null}
      </article>
    </m.li>
  );
}
