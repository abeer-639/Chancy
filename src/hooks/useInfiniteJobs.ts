"use client";

import { useCallback, useEffect, useState } from "react";
import type { JobFilters, JobPage } from "@/services/jobs.service";
import { useServices } from "@/store/AppStoreProvider";

interface Result {
  key: string;
  page: number;
  data?: JobPage;
  error?: boolean;
}

interface MoreState {
  key: string;
  kind: "loading" | "failed";
}

/**
 * Loads jobs 4 at a time. `jobs.list(filters, page)` returns everything up to `page`,
 * so each response simply replaces the previous one (no duplicates to merge).
 * Results are tagged with a key built from the filters, so a slow response for old filters is ignored.
 */
export function useInfiniteJobs({ query, field, minSalary, maxSalary, beginnerOnly }: JobFilters) {
  const { jobs } = useServices();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [more, setMore] = useState<MoreState | null>(null);

  const key = `${query ?? ""}|${field ?? "all"}|${minSalary ?? ""}|${maxSalary ?? ""}|${beginnerOnly ? 1 : 0}|${attempt}`;

  useEffect(() => {
    let cancelled = false;
    jobs
      .list({ query, field, minSalary, maxSalary, beginnerOnly }, 1)
      .then((data) => {
        if (!cancelled) setResult({ key, page: 1, data });
      })
      .catch(() => {
        if (!cancelled) setResult({ key, page: 1, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [jobs, key, query, field, minSalary, maxSalary, beginnerOnly]);

  const current = result?.key === key ? result : null;
  const status: "loading" | "ready" | "error" = !current ? "loading" : current.error ? "error" : "ready";
  const loadingMore = more?.key === key && more.kind === "loading";
  const moreFailed = more?.key === key && more.kind === "failed";
  const hasMore = status === "ready" && !!current?.data?.hasMore;

  const loadMore = useCallback(() => {
    if (!current?.data?.hasMore || loadingMore) return;
    const nextPage = current.page + 1;
    setMore({ key, kind: "loading" });
    jobs
      .list({ query, field, minSalary, maxSalary, beginnerOnly }, nextPage)
      .then((data) => {
        setResult((prev) => (prev?.key === key ? { key, page: nextPage, data } : prev));
        setMore(null);
      })
      .catch(() => setMore({ key, kind: "failed" }));
  }, [current, loadingMore, jobs, key, query, field, minSalary, maxSalary, beginnerOnly]);

  const retry = useCallback(() => {
    setResult(null);
    setMore(null);
    setAttempt((n) => n + 1);
  }, []);

  return {
    items: current?.data?.items ?? [],
    total: current?.data?.total ?? 0,
    status,
    hasMore,
    loadingMore,
    moreFailed,
    loadMore,
    retry,
  };
}
