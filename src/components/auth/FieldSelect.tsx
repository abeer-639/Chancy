"use client";

import { useTranslations } from "next-intl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { JOB_FIELDS, type JobField } from "@/config/fields";

interface FieldSelectProps {
  id: string;
  value: JobField | undefined;
  onChange: (value: JobField) => void;
  onBlur?: () => void;
  invalid?: boolean;
  describedBy?: string;
}

/** Job-field dropdown. Labels come from the dictionaries (`fields.<key>`). */
export function FieldSelect({ id, value, onChange, onBlur, invalid, describedBy }: FieldSelectProps) {
  const t = useTranslations("fields");
  const tAuth = useTranslations("auth");

  return (
    <Select value={value ?? ""} onValueChange={(next) => onChange(next as JobField)}>
      <SelectTrigger id={id} onBlur={onBlur} aria-invalid={invalid} aria-describedby={describedBy}>
        <SelectValue placeholder={tAuth("fieldPlaceholder")} />
      </SelectTrigger>
      <SelectContent>
        {JOB_FIELDS.map((key) => (
          <SelectItem key={key} value={key}>
            {t(key)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
