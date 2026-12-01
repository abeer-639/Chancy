"use client";

import { ArrowRight, CheckCircle2, Lock, SearchX, Sparkles, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/button";
import { formatDate, formatNumber, formatRelative, formatSalaryRange, getNextPeriodStart } from "@/lib/format";
import { isJobLocked } from "@/lib/jobs";
import { cn } from "@/lib/utils";
import { getErrorCode, type ServiceErrorCode } from "@/services";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";
import type { Job, Locale } from "@/types";
import { FavoriteButton } from "./FavoriteButton";
import { FIELD_ICONS } from "./fieldIcons";
import { JobCover } from "./JobCover";

interface Result {
  key: string;
  job?: Job;
  error?: ServiceErrorCode;
}

function BackLink() {
  const t = useTranslations("job");
  return (
    <Link href="/jobs" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
      <ArrowRight className="size-4 ltr:rotate-180" aria-hidden="true" />
      {t("back")}
    </Link>
  );
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="skeleton h-56 w-full rounded-2xl sm:h-72" />
      <div className="skeleton h-9 w-2/3 rounded-xl" />
      <div className="skeleton h-4 w-1/3 rounded-lg" />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="skeleton h-64 rounded-2xl" />
        <div className="skeleton h-48 rounded-2xl" />
      </div>
    </div>
  );
}

function ApplyPanel({ job }: { job: Job }) {
  const t = useTranslations("job");
  const locale = useLocale() as Locale;
  const user = useCurrentUser();
  const { applications } = useAppState();

  if (!user) return null;

  const boxClass = "glass space-y-4 rounded-2xl p-5";
  const note = "text-sm leading-relaxed text-muted-foreground";

  if (user.role === "company") {
    return (
      <div className={boxClass}>
        <p className={note}>{t("companyNote")}</p>
        {job.companyId === user.id ? (
          <Link href="/company/my-jobs" className={cn(buttonVariants({ variant: "secondary" }), "w-full")}>
            {t("manageJobs")}
          </Link>
        ) : null}
      </div>
    );
  }

  const applied = applications.some((a) => a.jobId === job.id && a.seekerId === user.id);
  const balance = user.points?.balance ?? 0;

  if (applied) {
    return (
      <div className={boxClass}>
        <p className="flex items-center gap-2 font-semibold text-aurora">
          <CheckCircle2 className="size-5" aria-hidden="true" />
          {t("applied")}
        </p>
        <Link href="/applications" className={cn(buttonVariants({ variant: "secondary" }), "w-full")}>
          {t("viewApplications")}
        </Link>
      </div>
    );
  }

  if (job.status !== "open") {
    return (
      <div className={boxClass}>
        <p className={note}>{t("closed")}</p>
      </div>
    );
  }

  if (balance < 1) {
    return (
      <div className={boxClass}>
        <p className="flex items-center gap-2 font-semibold text-ember">
          <Zap className="size-5" aria-hidden="true" />
          {t("noPoints")}
        </p>
        <p className={note}>{t("renewsOn", { date: formatDate(getNextPeriodStart().toISOString(), locale) })}</p>
      </div>
    );
  }

  return (
    <div className={boxClass}>
      <Link href={`/jobs/${job.id}/apply`} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
        {t("applyCta")}
      </Link>
      <p className={cn(note, "flex items-center gap-2")}>
        <Zap className="size-4 shrink-0 text-aurora" aria-hidden="true" />
        {t("applyCost", { count: formatNumber(balance, locale) })}
      </p>
    </div>
  );
}

export function JobDetails({ id }: { id: string }) {
  const t = useTranslations("job");
  const tFields = useTranslations("fields");
  const tErrors = useTranslations("errors");
  const locale = useLocale() as Locale;
  const user = useCurrentUser();
  const { jobs } = useServices();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const key = `${id}|${attempt}`;

  useEffect(() => {
    let cancelled = false;
    jobs
      .getById(id)
      .then((job) => {
        if (!cancelled) setResult({ key, job });
      })
      .catch((error) => {
        if (!cancelled) setResult({ key, error: getErrorCode(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [jobs, id, key]);

  const current = result?.key === key ? result : null;

  if (!current) return <DetailsSkeleton />;

  if (current.error === "not_found") {
    return (
      <div className="space-y-6">
        <BackLink />
        <EmptyState icon={SearchX} title={t("notFoundTitle")} description={tErrors("not_found")} />
      </div>
    );
  }

  if (current.error || !current.job) {
    return <ErrorState onRetry={() => setAttempt((n) => n + 1)} />;
  }

  const job = current.job;

  if (isJobLocked(job, user)) {
    return (
      <div className="space-y-6">
        <BackLink />
        <EmptyState icon={Lock} title={t("lockedTitle")} description={t("lockedDescription")} />
      </div>
    );
  }

  const FieldIcon = FIELD_ICONS[job.field];

  return (
    <article className="space-y-6">
      <BackLink />

      <header className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <JobCover
            src={job.imageUrl}
            field={job.field}
            sizes="96px"
            className="size-20 shrink-0 rounded-full border border-line sm:size-24"
          />
          <div className="min-w-0 space-y-2">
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
            <h1 className="text-3xl font-bold tracking-tight text-glow">{job.title}</h1>
            <p className="text-muted-foreground">
              {job.companyName} · {formatRelative(job.createdAt, locale)}
            </p>
          </div>
        </div>
        <FavoriteButton jobId={job.id} />
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="space-y-6">
          <section className="glass space-y-3 rounded-2xl p-5">
            <h2 className="text-lg font-semibold">{t("aboutTitle")}</h2>
            <p className="leading-relaxed text-muted-foreground">{job.description}</p>
          </section>

          <section className="glass space-y-3 rounded-2xl p-5">
            <h2 className="text-lg font-semibold">{t("requirementsTitle")}</h2>
            <ul className="space-y-2">
              {job.requirements.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-aurora" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <div className="glass space-y-1 rounded-2xl p-5">
            <p className="text-sm text-muted-foreground">{t("salary")}</p>
            <p className="aurora-text text-2xl font-bold tabular-nums">
              <bdi dir="ltr">{formatSalaryRange(job.salary)}</bdi>
            </p>
            <p className="pt-2 text-sm text-muted-foreground">
              {t("questionsCount", { count: formatNumber(job.questions.length, locale) })}
            </p>
          </div>
          <ApplyPanel job={job} />
        </aside>
      </div>
    </article>
  );
}
