"use client";

import { RotateCcw, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { JOB_FIELDS, type JobField } from "@/config/fields";

export interface FilterValues {
  query: string;
  field: JobField | "all";
  minSalary: string;
  maxSalary: string;
}

export const EMPTY_FILTERS: FilterValues = { query: "", field: "all", minSalary: "", maxSalary: "" };

interface JobFiltersProps {
  values: FilterValues;
  onChange: (values: FilterValues) => void;
}

export function JobFilters({ values, onChange }: JobFiltersProps) {
  const t = useTranslations("home");
  const tFields = useTranslations("fields");
  const dirty = JSON.stringify(values) !== JSON.stringify(EMPTY_FILTERS);
  const set = <K extends keyof FilterValues>(key: K, value: FilterValues[K]) => onChange({ ...values, [key]: value });

  return (
    <div role="search" aria-label={t("filtersLabel")} className="glass space-y-4 rounded-2xl p-4 sm:p-5">
      <div className="space-y-2">
        <Label htmlFor="job-search">{t("searchLabel")}</Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="job-search"
            type="search"
            value={values.query}
            onChange={(event) => set("query", event.target.value)}
            placeholder={t("searchPlaceholder")}
            className="ps-11"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="job-field">{t("fieldLabel")}</Label>
          <Select value={values.field} onValueChange={(next) => set("field", next as FilterValues["field"])}>
            <SelectTrigger id="job-field">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("fieldAll")}</SelectItem>
              {JOB_FIELDS.map((key) => (
                <SelectItem key={key} value={key}>
                  {tFields(key)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-min-salary">{t("salaryMin")}</Label>
          <Input
            id="job-min-salary"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            dir="ltr"
            value={values.minSalary}
            onChange={(event) => set("minSalary", event.target.value)}
            placeholder="0"
            className="text-start"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-max-salary">{t("salaryMax")}</Label>
          <Input
            id="job-max-salary"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            dir="ltr"
            value={values.maxSalary}
            onChange={(event) => set("maxSalary", event.target.value)}
            placeholder="5000"
            className="text-start"
          />
        </div>
      </div>

      {dirty ? (
        <div className="flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(EMPTY_FILTERS)}>
            <RotateCcw className="rtl:-scale-x-100" aria-hidden="true" />
            {t("resetFilters")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
