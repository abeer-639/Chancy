"use client";

import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types";

const STYLES = {
  pending: { icon: Clock, className: "bg-nebula/15 text-nebula" },
  shortlisted: { icon: CheckCircle2, className: "bg-aurora/15 text-aurora" },
  rejected: { icon: XCircle, className: "bg-ember/15 text-ember" },
} as const;

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const t = useTranslations("status");
  const { icon: Icon, className } = STYLES[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {t(status)}
    </span>
  );
}
