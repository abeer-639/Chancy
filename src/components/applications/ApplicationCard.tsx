"use client";

import { m } from "framer-motion";
import { ChevronDown, FileText, Pencil, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useMountedOnOpen } from "@/hooks/useMountedOnOpen";
import { formatRelative } from "@/lib/format";
import type { Application, Job, Locale } from "@/types";
import { StatusBadge } from "./StatusBadge";

// Dialogs load their code and mount only after the first click on Edit or Delete.
const DeleteApplicationDialog = dynamic(() => import("./DeleteApplicationDialog").then((mod) => mod.DeleteApplicationDialog));
const EditApplicationDialog = dynamic(() => import("./EditApplicationDialog").then((mod) => mod.EditApplicationDialog));

interface ApplicationCardProps {
  application: Application;
  job: Job | undefined;
  index: number;
}

export function ApplicationCard({ application, job, index }: ApplicationCardProps) {
  const t = useTranslations("applications");
  const locale = useLocale() as Locale;
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const editMounted = useMountedOnOpen(editOpen);
  const deleteMounted = useMountedOnOpen(deleteOpen);
  const pending = application.status === "pending";
  const title = job?.title ?? t("jobDeleted");

  return (
    <m.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <article className="glass lift space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg leading-snug font-semibold">
              {job ? (
                <Link href={`/jobs/${job.id}`} className="transition-colors hover:text-aurora">
                  {title}
                </Link>
              ) : (
                title
              )}
            </h3>
            {job ? <p className="text-sm text-muted-foreground">{job.companyName}</p> : null}
          </div>
          <StatusBadge status={application.status} />
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <span>{t("appliedOn", { date: formatRelative(application.createdAt, locale) })}</span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="size-3.5" aria-hidden="true" />
            <bdi>{application.cvName}</bdi>
          </span>
        </div>

        <details className="group soft-well rounded-xl">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
            {t("viewAnswers")}
            <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <dl className="space-y-4 px-4 pb-4">
            {application.answers.map((answer, i) => (
              <div key={i} className="space-y-1">
                <dt className="text-xs text-muted-foreground">{job?.questions[i] ?? t("answerN", { n: i + 1 })}</dt>
                <dd className="text-sm leading-relaxed whitespace-pre-line">{answer}</dd>
              </div>
            ))}
          </dl>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">{pending ? "" : t("lockedEdit")}</p>
          <div className="flex gap-2">
            {pending && job ? (
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil aria-hidden="true" />
                {t("edit")}
              </Button>
            ) : null}
            <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 aria-hidden="true" />
              {t("delete")}
            </Button>
          </div>
        </div>
      </article>

      {job && pending && editMounted ? (
        <EditApplicationDialog application={application} job={job} open={editOpen} onOpenChange={setEditOpen} />
      ) : null}
      {deleteMounted ? (
        <DeleteApplicationDialog applicationId={application.id} jobTitle={title} open={deleteOpen} onOpenChange={setDeleteOpen} />
      ) : null}
    </m.li>
  );
}
