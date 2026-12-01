"use client";

import { m } from "framer-motion";
import { Inbox, Lock, LockOpen, Pencil, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { FIELD_ICONS } from "@/components/jobs/fieldIcons";
import { Button } from "@/components/ui/button";
import { useMountedOnOpen } from "@/hooks/useMountedOnOpen";
import { formatRelative, formatSalaryRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getErrorCode } from "@/services";
import { useServices } from "@/store/AppStoreProvider";
import type { Job, Locale } from "@/types";

// Dialogs load their code and mount only after the first click on Edit or Delete.
const DeleteJobDialog = dynamic(() => import("./DeleteJobDialog").then((mod) => mod.DeleteJobDialog));
const EditJobDialog = dynamic(() => import("./EditJobDialog").then((mod) => mod.EditJobDialog));

interface CompanyJobCardProps {
  job: Job;
  applicationsCount: number;
  index: number;
}

export function CompanyJobCard({ job, applicationsCount, index }: CompanyJobCardProps) {
  const t = useTranslations("myJobs");
  const tFields = useTranslations("fields");
  const tErrors = useTranslations("errors");
  const locale = useLocale() as Locale;
  const { jobs } = useServices();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const editMounted = useMountedOnOpen(editOpen);
  const deleteMounted = useMountedOnOpen(deleteOpen);
  const open = job.status === "open";
  const FieldIcon = FIELD_ICONS[job.field];

  const toggleStatus = async () => {
    setToggling(true);
    try {
      await jobs.setStatus(job.id, open ? "closed" : "open");
      toast.success(open ? t("closedToast") : t("reopenedToast"));
    } catch (error) {
      toast.error(tErrors(getErrorCode(error)));
    } finally {
      setToggling(false);
    }
  };

  return (
    <m.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <article className="glass lift space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                <FieldIcon className="size-3.5" aria-hidden="true" />
                {tFields(job.field)}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium",
                  open ? "bg-aurora/15 text-aurora" : "bg-muted text-muted-foreground",
                )}
              >
                {open ? t("statusOpen") : t("statusClosed")}
              </span>
            </div>
            <h3 className="text-lg leading-snug font-semibold">
              <Link href={`/jobs/${job.id}`} className="transition-colors hover:text-aurora">
                {job.title}
              </Link>
            </h3>
            <p className="text-sm text-muted-foreground">
              <bdi dir="ltr">{formatSalaryRange(job.salary)}</bdi> · {formatRelative(job.createdAt, locale)}
            </p>
          </div>

          <Link
            href={`/applications?job=${job.id}`}
            className="soft-well inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm transition-colors hover:text-aurora"
          >
            <Inbox className="size-4" aria-hidden="true" />
            {t("applications", { count: applicationsCount })}
          </Link>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={toggleStatus} disabled={toggling}>
            {open ? <Lock aria-hidden="true" /> : <LockOpen aria-hidden="true" />}
            {open ? t("close") : t("reopen")}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil aria-hidden="true" />
            {t("edit")}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
            <Trash2 aria-hidden="true" />
            {t("delete")}
          </Button>
        </div>
      </article>

      {editMounted ? <EditJobDialog job={job} open={editOpen} onOpenChange={setEditOpen} /> : null}
      {deleteMounted ? (
        <DeleteJobDialog
          jobId={job.id}
          jobTitle={job.title}
          applicationsCount={applicationsCount}
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
        />
      ) : null}
    </m.li>
  );
}
