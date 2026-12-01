"use client";

import { Inbox } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { JobCardSkeleton } from "@/components/jobs/JobCardSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLoadGate } from "@/hooks/useLoadGate";
import { useAppState, useServices } from "@/store/AppStoreProvider";
import type { ApplicationStatus } from "@/types";
import { CompanyApplicationCard } from "./CompanyApplicationCard";

const STATUSES: ApplicationStatus[] = ["pending", "shortlisted", "rejected"];

/** Received applications for a company, filterable by status and job. `?job=<id>` pre-selects a job. */
export function CompanyApplications({ companyId }: { companyId: string }) {
  const t = useTranslations("received");
  const tStatus = useTranslations("status");
  const { applications: service } = useServices();
  const { applications, jobs, users } = useAppState();
  const params = useSearchParams();
  const [status, setStatus] = useState<ApplicationStatus | "all">("all");
  const [jobId, setJobId] = useState<string>(params.get("job") ?? "all");

  const load = useCallback(() => service.listForCompany(companyId, { status, jobId }), [service, companyId, status, jobId]);
  const gate = useLoadGate(load);

  const myJobs = useMemo(() => jobs.filter((j) => j.companyId === companyId), [jobs, companyId]);
  const rows = useMemo(
    () =>
      applications
        .map((application) => ({ application, job: myJobs.find((j) => j.id === application.jobId) }))
        .filter((row): row is { application: typeof row.application; job: (typeof myJobs)[number] } => !!row.job)
        .filter(({ application }) => status === "all" || application.status === status)
        .filter(({ application }) => jobId === "all" || application.jobId === jobId)
        .sort((a, b) => b.application.createdAt.localeCompare(a.application.createdAt)),
    [applications, myJobs, status, jobId],
  );

  return (
    <div className="space-y-5">
      <div className="glass grid gap-4 rounded-2xl p-4 sm:grid-cols-2 sm:p-5" role="search" aria-label={t("filters")}>
        <div className="space-y-2">
          <Label htmlFor="filter-job">{t("filterJob")}</Label>
          <Select value={jobId} onValueChange={setJobId}>
            <SelectTrigger id="filter-job">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allJobs")}</SelectItem>
              {myJobs.map((job) => (
                <SelectItem key={job.id} value={job.id}>
                  {job.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="filter-status">{t("filterStatus")}</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as ApplicationStatus | "all")}>
            <SelectTrigger id="filter-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allStatuses")}</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {tStatus(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {gate.status === "error" ? (
        <ErrorState onRetry={gate.retry} />
      ) : gate.status === "loading" ? (
        <ul className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }, (_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <EmptyState icon={Inbox} title={t("emptyTitle")} description={t("emptyDescription")} />
      ) : (
        <ul className="space-y-4">
          {rows.map(({ application, job }, index) => (
            <CompanyApplicationCard
              key={application.id}
              application={application}
              job={job}
              seeker={users.find((u) => u.id === application.seekerId)}
              index={index}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
