"use client";

import { ClipboardList } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useCallback, useMemo } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { JobCardSkeleton } from "@/components/jobs/JobCardSkeleton";
import { buttonVariants } from "@/components/ui/button";
import { useLoadGate } from "@/hooks/useLoadGate";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";
import { ApplicationCard } from "./ApplicationCard";
import { CompanyApplications } from "./CompanyApplications";

function SeekerApplications({ userId }: { userId: string }) {
  const t = useTranslations("applications");
  const { applications: service } = useServices();
  const { applications, jobs } = useAppState();
  const load = useCallback(() => service.listForSeeker(userId), [service, userId]);
  const { status, retry } = useLoadGate(load);

  const rows = useMemo(
    () =>
      applications
        .filter((a) => a.seekerId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((application) => ({ application, job: jobs.find((j) => j.id === application.jobId) })),
    [applications, jobs, userId],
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
        icon={ClipboardList}
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        action={
          <Link href="/jobs" className={buttonVariants({ variant: "secondary" })}>
            {t("browse")}
          </Link>
        }
      />
    );
  }

  return (
    <ul className="space-y-4">
      {rows.map(({ application, job }, index) => (
        <ApplicationCard key={application.id} application={application} job={job} index={index} />
      ))}
    </ul>
  );
}

/** Seekers see their own applications; companies see the ones they received. */
export function ApplicationsView() {
  const t = useTranslations("nav");
  const tPage = useTranslations("applications");
  const user = useCurrentUser();
  if (!user) return null;

  if (user.role === "company") {
    return (
      <PageShell title={t("applicationsCompany")} description={tPage("companyDescription")}>
        <CompanyApplications companyId={user.id} />
      </PageShell>
    );
  }

  return (
    <PageShell title={t("applicationsSeeker")} description={tPage("description")}>
      <SeekerApplications userId={user.id} />
    </PageShell>
  );
}
