"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EMPTY_FILTERS, type FilterValues } from "@/components/jobs/JobFilters";
import { JOB_FIELDS, type JobField } from "@/config/fields";

const TEXT_DELAY_MS = 350;

const toDigits = (value: string | null) => (value && /^\d{1,7}$/.test(value.trim()) ? value.trim() : "");

/** URL -> filters. Anything unknown or malformed falls back to "no filter". */
function parse(params: URLSearchParams): FilterValues {
  const field = params.get("field");
  return {
    query: (params.get("q") ?? "").slice(0, 100),
    field: JOB_FIELDS.includes(field as JobField) ? (field as JobField) : "all",
    minSalary: toDigits(params.get("salaryMin")),
    maxSalary: toDigits(params.get("salaryMax")),
  };
}

const activeCount = (values: FilterValues) =>
  [values.query.trim(), values.field !== "all", values.minSalary, values.maxSalary].filter(Boolean).length;

/** Filters -> query string (empty when nothing is filtered). */
function toQuery(values: FilterValues) {
  const params = new URLSearchParams();
  if (values.query.trim()) params.set("q", values.query.trim());
  if (values.field !== "all") params.set("field", values.field);
  if (values.minSalary) params.set("salaryMin", values.minSalary);
  if (values.maxSalary) params.set("salaryMax", values.maxSalary);
  return params.toString();
}

/**
 * Job filters that live in the page URL (?q=react&field=tech&salaryMin=500&salaryMax=2000).
 * - Read from the URL on load, so a shared link or a refresh keeps the filters.
 * - Typing updates the URL after a short pause with `replace`; picking a field or resetting adds a history
 *   entry with `push`, so the browser's back button steps through those choices.
 * - Back/forward (or any other navigation) changes the URL, and the filters follow it.
 * The inputs keep their own state so typing never waits for the URL.
 */
export function useJobFilterParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlValues = useMemo(() => parse(new URLSearchParams(searchParams.toString())), [searchParams]);
  const urlKey = toQuery(urlValues);

  const [values, setValues] = useState<FilterValues>(urlValues);
  const [seenKey, setSeenKey] = useState(urlKey);
  const [expectedKey, setExpectedKey] = useState(urlKey);

  // The URL changed. If we did not cause it (back/forward, a link), adopt it; our own writes are ignored.
  if (urlKey !== seenKey) {
    setSeenKey(urlKey);
    if (urlKey !== expectedKey) {
      setExpectedKey(urlKey);
      setValues(urlValues);
    }
  }

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const write = useCallback(
    (next: FilterValues, how: "push" | "replace") => {
      const key = toQuery(next);
      if (key === urlKey) return;
      setExpectedKey(key);
      const url = key ? `${pathname}?${key}` : pathname;
      if (how === "push") router.push(url, { scroll: false });
      else router.replace(url, { scroll: false });
    },
    [pathname, router, urlKey],
  );

  const update = useCallback(
    (next: FilterValues) => {
      setValues(next);
      if (timer.current) clearTimeout(timer.current);
      // A field change, or a reset that clears several filters at once, is a step worth going back to.
      // Editing one text box (even clearing it) just replaces the current entry.
      const isReset = toQuery(next) === toQuery(EMPTY_FILTERS) && activeCount(values) > 1;
      const discrete = next.field !== values.field || isReset;
      if (discrete) write(next, "push");
      else timer.current = setTimeout(() => write(next, "replace"), TEXT_DELAY_MS);
    },
    [values, write],
  );

  return [values, update] as const;
}
