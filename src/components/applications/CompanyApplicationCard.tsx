"use client";

import { m } from "framer-motion";
import { Eye, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { useMountedOnOpen } from "@/hooks/useMountedOnOpen";
import { formatRelative } from "@/lib/format";
import { getDisplayName } from "@/lib/user";
import type { Application, Job, Locale, User } from "@/types";
import { ApplicationFavoriteButton } from "./ApplicationFavoriteButton";
import { StatusBadge } from "./StatusBadge";

// The review dialog loads its code and mounts only after the first click on Review.
const ReviewApplicationDialog = dynamic(() => import("./ReviewApplicationDialog").then((mod) => mod.ReviewApplicationDialog));

interface CompanyApplicationCardProps {
  application: Application;
  job: Job;
  seeker: User | undefined;
  index: number;
}

export function CompanyApplicationCard({ application, job, seeker, index }: CompanyApplicationCardProps) {
  const t = useTranslations("received");
  const tFields = useTranslations("fields");
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const reviewMounted = useMountedOnOpen(open);
  const name = seeker ? getDisplayName(seeker) : t("unknownSeeker");

  return (
    <m.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <article className="glass lift flex flex-wrap items-center gap-4 rounded-2xl p-5">
        <Avatar name={name} src={seeker?.avatarUrl} size={48} />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold">{name}</h3>
            <StatusBadge status={application.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {job.title}
            {seeker ? ` · ${tFields(seeker.field)}` : ""}
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>{formatRelative(application.createdAt, locale)}</span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5" aria-hidden="true" />
              <bdi>{application.cvName}</bdi>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1">
          <ApplicationFavoriteButton applicationId={application.id} />
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
            <Eye aria-hidden="true" />
            {t("review")}
          </Button>
        </div>
      </article>

      {reviewMounted ? (
        <ReviewApplicationDialog application={application} job={job} seeker={seeker} open={open} onOpenChange={setOpen} />
      ) : null}
    </m.li>
  );
}
