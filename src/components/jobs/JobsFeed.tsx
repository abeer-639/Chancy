"use client";

import { Loader2, SearchX } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Suspense, useEffect, useRef } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useInfiniteJobs } from "@/hooks/useInfiniteJobs";
import { useJobFilterParams } from "@/hooks/useJobFilterParams";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/types";
import { JobCard } from "./JobCard";
import { JobCardSkeleton } from "./JobCardSkeleton";
import { EMPTY_FILTERS, JobFilters } from "./JobFilters";

const toNumber = (value: string) => {
  const n = Number(value);
  return value.trim() === "" || !Number.isFinite(n) || n < 0 ? undefined : n;
};

interface JobsFeedProps {
  /** Only beginner jobs (used by the startups page). */
  beginnerOnly?: boolean;
  /** Section heading; defaults to "Latest jobs". */
  title?: string;
}

function FeedFallback() {
  return (
    <ul className="space-y-4" aria-busy="true">
      {Array.from({ length: 4 }, (_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </ul>
  );
}

/** The filters live in the URL (useSearchParams), which needs a Suspense boundary during prerendering. */
export function JobsFeed(props: JobsFeedProps = {}) {
  return (
    <Suspense fallback={<FeedFallback />}>
      <JobsFeedContent {...props} />
    </Suspense>
  );
}

function JobsFeedContent({ beginnerOnly, title }: JobsFeedProps) {
  const t = useTranslations("home");
  const locale = useLocale() as Locale;
  const [values, setValues] = useJobFilterParams();

  const query = useDebouncedValue(values.query.trim());
  const minSalary = useDebouncedValue(values.minSalary);
  const maxSalary = useDebouncedValue(values.maxSalary);

  const { items, total, status, hasMore, loadingMore, moreFailed, loadMore, retry } = useInfiniteJobs({
    query,
    field: values.field,
    minSalary: toNumber(minSalary),
    maxSalary: toNumber(maxSalary),
    beginnerOnly,
  });

  // Infinite scroll: load the next 4 when the sentinel gets within 300px of the viewport.
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loadingMore || moreFailed) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "300px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, moreFailed, loadMore, items.length]);

  const filtersActive = JSON.stringify(values) !== JSON.stringify(EMPTY_FILTERS);

  return (
    <section id="jobs" aria-labelledby="jobs-heading" className="scroll-mt-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="jobs-heading" className="text-2xl font-bold tracking-tight">
          {title ?? t("jobsTitle")}
        </h2>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {status === "ready"
            ? t("resultsCount", { n: total, label: formatNumber(total, locale) })
            : null}
        </p>
      </div>

      <JobFilters values={values} onChange={setValues} />

      {status === "error" ? (
        <ErrorState onRetry={retry} />
      ) : status === "loading" ? (
        <ul className="space-y-4" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </ul>
      ) : items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t("emptyTitle")}
          description={t("emptyDescription")}
          action={
            filtersActive ? (
              <Button variant="secondary" size="sm" onClick={() => setValues(EMPTY_FILTERS)}>
                {t("resetFilters")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ul className="space-y-4">
            {items.map((job, index) => (
              <JobCard key={job.id} job={job} index={index} />
            ))}
            {loadingMore ? (
              <>
                <JobCardSkeleton />
                <JobCardSkeleton />
              </>
            ) : null}
          </ul>

          <div ref={sentinelRef} aria-hidden="true" />

          {moreFailed ? (
            <div className="flex flex-col items-center gap-3 py-4 text-sm text-muted-foreground" role="alert">
              {t("loadMoreError")}
              <Button variant="secondary" size="sm" onClick={loadMore}>
                {t("retry")}
              </Button>
            </div>
          ) : loadingMore ? (
            <p className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {t("loadingMore")}
            </p>
          ) : !hasMore ? (
            <p className="py-4 text-center text-sm text-muted-foreground">{t("endOfList")}</p>
          ) : null}
        </>
      )}
    </section>
  );
}
