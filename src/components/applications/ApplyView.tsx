"use client";

import { ArrowRight, CheckCircle2, Lock, SearchX, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/button";
import { formatDate, formatNumber, getNextPeriodStart } from "@/lib/format";
import { isJobLocked } from "@/lib/jobs";
import { cn } from "@/lib/utils";
import type { ApplicationValues } from "@/lib/validators/application";
import { getErrorCode, type ServiceErrorCode } from "@/services";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";
import type { Job, Locale } from "@/types";
import { ApplicationForm } from "./ApplicationForm";

interface Result {
  key: string;
  job?: Job;
  error?: ServiceErrorCode;
}

function Skeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="skeleton h-9 w-2/3 rounded-xl" />
      <div className="skeleton h-4 w-1/3 rounded-lg" />
      <div className="skeleton h-96 w-full rounded-2xl" />
    </div>
  );
}

export function ApplyView({ id }: { id: string }) {
  const t = useTranslations("apply");
  const tJob = useTranslations("job");
  const tErrors = useTranslations("errors");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const user = useCurrentUser();
  const { applications } = useAppState();
  const services = useServices();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  // Set before submitting so the "already applied" / "no points" guards don't flash after the point is spent.
  const [sent, setSent] = useState(false);
  const key = `${id}|${attempt}`;

  useEffect(() => {
    let cancelled = false;
    services.jobs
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
  }, [services, id, key]);

  const current = result?.key === key ? result : null;
  if (!current || !user) return <Skeleton />;

  const back = (
    <Link
      href={`/jobs/${id}`}
      className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowRight className="size-4 ltr:rotate-180" aria-hidden="true" />
      {t("backToJob")}
    </Link>
  );

  if (current.error === "not_found") {
    return (
      <div className="space-y-6">
        {back}
        <EmptyState icon={SearchX} title={tJob("notFoundTitle")} description={tErrors("not_found")} />
      </div>
    );
  }
  if (current.error || !current.job) return <ErrorState onRetry={() => setAttempt((n) => n + 1)} />;

  const job = current.job;
  const balance = user.points?.balance ?? 0;

  const blocked = (() => {
    if (sent) return null;
    if (user.role !== "seeker") return { icon: Lock, title: t("companyTitle"), description: tErrors("forbidden") };
    if (isJobLocked(job, user)) return { icon: Lock, title: tJob("lockedTitle"), description: tJob("lockedDescription") };
    if (job.status !== "open") return { icon: Lock, title: tJob("closed"), description: undefined };
    if (applications.some((a) => a.jobId === job.id && a.seekerId === user.id)) {
      return { icon: CheckCircle2, title: tJob("applied"), description: undefined, link: "/applications" };
    }
    if (balance < 1) {
      return {
        icon: Zap,
        title: tJob("noPoints"),
        description: tJob("renewsOn", { date: formatDate(getNextPeriodStart().toISOString(), locale) }),
      };
    }
    return null;
  })();

  if (blocked) {
    return (
      <div className="space-y-6">
        {back}
        <EmptyState
          icon={blocked.icon}
          title={blocked.title}
          description={blocked.description}
          action={
            blocked.link ? (
              <Link href={blocked.link} className={cn(buttonVariants({ variant: "secondary" }))}>
                {tJob("viewApplications")}
              </Link>
            ) : undefined
          }
        />
      </div>
    );
  }

  const handleSubmit = async (values: ApplicationValues) => {
    setSent(true);
    try {
      await services.applications.create({ jobId: job.id, seekerId: user.id, answers: values.answers, cvName: values.cvName });
    } catch (error) {
      setSent(false);
      throw error;
    }
    toast.success(t("success"));
    router.push("/applications");
  };

  return (
    <div className="space-y-6">
      {back}
      <header className="space-y-1.5">
        <h1 className="text-3xl font-bold tracking-tight text-glow">{t("title")}</h1>
        <p className="text-muted-foreground">
          {job.title} · {job.companyName}
        </p>
      </header>

      <div className="glass rounded-2xl p-5 sm:p-7">
        <ApplicationForm
          job={job}
          savedCvName={user.seekerProfile?.defaultCvName}
          submitLabel={t("submit")}
          submittingLabel={t("submitting")}
          onSubmit={handleSubmit}
          footerNote={
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Zap className="size-4 shrink-0 text-aurora" aria-hidden="true" />
              {tJob("applyCost", { count: formatNumber(balance, locale) })}
            </p>
          }
        />
      </div>
    </div>
  );
}
