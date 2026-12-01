"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useCallback, useMemo } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/button";
import { useLoadGate } from "@/hooks/useLoadGate";
import { useAppState, useCurrentUser, useServices } from "@/store/AppStoreProvider";
import { CompanyApplicationCard } from "@/components/applications/CompanyApplicationCard";
import { JobCard } from "./JobCard";
import { JobCardSkeleton } from "./JobCardSkeleton";

function SeekerFavorites({ userId }: { userId: string }) {
  const t = useTranslations("favorites");
  const { favorites: service } = useServices();
  const { favorites, jobs } = useAppState();
  const load = useCallback(() => service.list(userId, "job"), [service, userId]);
  const { status, retry } = useLoadGate(load);

  // Derived from the store, so un-favoriting removes the card as soon as the request settles.
  const saved = useMemo(() => {
    const ids = new Set(favorites.filter((f) => f.userId === userId && f.kind === "job").map((f) => f.targetId));
    return jobs.filter((job) => ids.has(job.id));
  }, [favorites, jobs, userId]);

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
  if (saved.length === 0) {
    return (
      <EmptyState
        icon={Heart}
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
      {saved.map((job, index) => (
        <JobCard key={job.id} job={job} index={index} />
      ))}
    </ul>
  );
}

function CompanyFavorites({ userId }: { userId: string }) {
  const t = useTranslations("favorites");
  const { favorites: service } = useServices();
  const { favorites, applications, jobs, users } = useAppState();
  const load = useCallback(() => service.list(userId, "application"), [service, userId]);
  const { status, retry } = useLoadGate(load);

  const saved = useMemo(() => {
    const ids = new Set(favorites.filter((f) => f.userId === userId && f.kind === "application").map((f) => f.targetId));
    return applications
      .filter((a) => ids.has(a.id))
      .map((application) => ({ application, job: jobs.find((j) => j.id === application.jobId) }))
      .filter((row): row is { application: typeof row.application; job: (typeof jobs)[number] } => !!row.job);
  }, [favorites, applications, jobs, userId]);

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
  if (saved.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title={t("companyEmptyTitle")}
        description={t("companyEmptyDescription")}
        action={
          <Link href="/applications" className={buttonVariants({ variant: "secondary" })}>
            {t("browseApplications")}
          </Link>
        }
      />
    );
  }

  return (
    <ul className="space-y-4">
      {saved.map(({ application, job }, index) => (
        <CompanyApplicationCard
          key={application.id}
          application={application}
          job={job}
          seeker={users.find((u) => u.id === application.seekerId)}
          index={index}
        />
      ))}
    </ul>
  );
}

/** Seekers see saved jobs; companies see saved applications. */
export function FavoritesView() {
  const t = useTranslations("nav");
  const tPage = useTranslations("favorites");
  const user = useCurrentUser();
  if (!user) return null;

  if (user.role === "company") {
    return (
      <PageShell title={t("favorites")} description={tPage("companyDescription")}>
        <CompanyFavorites userId={user.id} />
      </PageShell>
    );
  }

  return (
    <PageShell title={t("favorites")} description={tPage("description")}>
      <SeekerFavorites userId={user.id} />
    </PageShell>
  );
}
