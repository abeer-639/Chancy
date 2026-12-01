"use client";

import { Briefcase, PlusCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useCallback, useMemo } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { JobCardSkeleton } from "@/components/jobs/JobCardSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/button";
import { useLoadGate } from "@/hooks/useLoadGate";
import { cn } from "@/lib/utils";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";
import { CompanyJobCard } from "./CompanyJobCard";

function Jobs({ companyId }: { companyId: string }) {
  const t = useTranslations("myJobs");
  const { jobs: service } = useServices();
  const { jobs, applications } = useAppState();
  const load = useCallback(() => service.listByCompany(companyId), [service, companyId]);
  const { status, retry } = useLoadGate(load);

  const rows = useMemo(
    () =>
      jobs
        .filter((j) => j.companyId === companyId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((job) => ({ job, count: applications.filter((a) => a.jobId === job.id).length })),
    [jobs, applications, companyId],
  );

  if (status === "error") return <ErrorState onRetry={retry} />;
  if (status === "loading") {
    return (
      <ul className="space-y-4" aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <JobCardSkeleton key={i} />
        ))}
      </ul>
    );
  }
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        action={
          <Link href="/company/new-job" className={buttonVariants({ variant: "secondary" })}>
            {t("addFirst")}
          </Link>
        }
      />
    );
  }

  return (
    <ul className="space-y-4">
      {rows.map(({ job, count }, index) => (
        <CompanyJobCard key={job.id} job={job} applicationsCount={count} index={index} />
      ))}
    </ul>
  );
}

export function MyJobsView() {
  const t = useTranslations("nav");
  const tPage = useTranslations("myJobs");
  const user = useCurrentUser();
  if (!user) return null;

  return (
    <PageShell
      title={t("myJobs")}
      description={tPage("description")}
      actions={
        <Link href="/company/new-job" className={cn(buttonVariants({ variant: "secondary" }))}>
          <PlusCircle aria-hidden="true" />
          {t("newJob")}
        </Link>
      }
    >
      <Jobs companyId={user.id} />
    </PageShell>
  );
}
