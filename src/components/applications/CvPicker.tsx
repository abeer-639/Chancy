"use client";

import { FileText, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { CV_MIME_TYPE } from "@/lib/constants";

interface CvPickerProps {
  id: string;
  value: string;
  /** Name of the CV saved on the seeker's profile, offered as a one-click option. */
  savedName?: string;
  invalid?: boolean;
  describedBy?: string;
  onPick: (file: File) => void;
  onUseSaved: () => void;
  onClear: () => void;
}

export function CvPicker({ id, value, savedName, invalid, describedBy, onPick, onUseSaved, onClear }: CvPickerProps) {
  const t = useTranslations("apply");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={`${CV_MIME_TYPE},.pdf`}
        className="sr-only"
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // lets the same file be picked again after an error
          if (file) onPick(file);
        }}
      />

      {value ? (
        <div className="soft-well flex items-center justify-between gap-3 rounded-xl border border-aurora/30 px-4 py-3">
          <span className="flex min-w-0 items-center gap-2.5 text-sm">
            <FileText className="size-5 shrink-0 text-aurora" aria-hidden="true" />
            <bdi className="truncate">{value}</bdi>
          </span>
          <button
            type="button"
            onClick={onClear}
            aria-label={t("removeFile")}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
          <Upload aria-hidden="true" />
          {value ? t("changeFile") : t("chooseFile")}
        </Button>
        {savedName && savedName !== value ? (
          <Button type="button" variant="ghost" size="sm" onClick={onUseSaved}>
            {t("useSaved", { name: savedName })}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
