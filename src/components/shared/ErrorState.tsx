"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ title, description, onRetry, className }: ErrorStateProps) {
  const t = useTranslations("states");

  return (
    <div role="alert" className={cn("glass flex flex-col items-center gap-4 rounded-2xl px-6 py-12 text-center", className)}>
      <span className="soft-well grid size-16 place-items-center rounded-2xl text-ember">
        <TriangleAlert className="size-7" aria-hidden="true" />
      </span>
      <div className="max-w-sm space-y-1.5">
        <h2 className="text-lg font-semibold">{title ?? t("errorTitle")}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{description ?? t("errorDescription")}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="soft-key inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-transform active:scale-95"
        >
          <RotateCcw className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          {t("retry")}
        </button>
      ) : null}
    </div>
  );
}
