"use client";

import { Check, ExternalLink, FileText, LoaderCircle, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getDisplayName } from "@/lib/user";
import { getErrorCode } from "@/services";
import { useServices } from "@/store/AppStoreProvider";
import type { Application, ApplicationStatus, Job, User } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface ReviewApplicationDialogProps {
  application: Application;
  job: Job;
  seeker: User | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReviewApplicationDialog({ application, job, seeker, open, onOpenChange }: ReviewApplicationDialogProps) {
  const t = useTranslations("received");
  const tApps = useTranslations("applications");
  const tFields = useTranslations("fields");
  const tErrors = useTranslations("errors");
  const { applications } = useServices();
  const [busy, setBusy] = useState<ApplicationStatus | null>(null);
  const name = seeker ? getDisplayName(seeker) : t("unknownSeeker");
  const profile = seeker?.seekerProfile;
  const links = Object.entries(profile?.links ?? {}).filter(([, url]) => !!url) as [string, string][];

  const decide = async (status: ApplicationStatus) => {
    setBusy(status);
    try {
      await applications.setStatus(application.id, status);
      toast.success(status === "shortlisted" ? t("shortlistedToast") : t("rejectedToast"));
    } catch (error) {
      toast.error(tErrors(getErrorCode(error)));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={tApps("close")} className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <Avatar name={name} src={seeker?.avatarUrl} size={48} />
            <div className="min-w-0 space-y-0.5">
              <DialogTitle className="truncate">{name}</DialogTitle>
              <DialogDescription>
                {seeker ? tFields(seeker.field) : null} · {job.title}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={application.status} />
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <FileText className="size-4" aria-hidden="true" />
              <bdi>{application.cvName}</bdi>
            </span>
          </div>

          {profile?.bio ? <p className="text-sm leading-relaxed text-muted-foreground">{profile.bio}</p> : null}

          {profile?.skills.length ? (
            <ul className="flex flex-wrap gap-2" aria-label={t("skills")}>
              {profile.skills.map((skill) => (
                <li key={skill} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  {skill}
                </li>
              ))}
            </ul>
          ) : null}

          {links.length ? (
            <ul className="flex flex-wrap gap-3 text-sm">
              {links.map(([kind, url]) => (
                <li key={kind}>
                  <a href={url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-aurora hover:underline">
                    {kind}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          <section className="space-y-4">
            <h3 className="text-sm font-semibold">{t("answers")}</h3>
            <dl className="space-y-4">
              {application.answers.map((answer, i) => (
                <div key={i} className="soft-well space-y-1 rounded-xl p-4">
                  <dt className="text-xs text-muted-foreground">{job.questions[i] ?? tApps("answerN", { n: i + 1 })}</dt>
                  <dd className="text-sm leading-relaxed whitespace-pre-line">{answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              variant="destructive"
              onClick={() => decide("rejected")}
              disabled={busy !== null || application.status === "rejected"}
            >
              {busy === "rejected" ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <X aria-hidden="true" />}
              {t("reject")}
            </Button>
            <Button onClick={() => decide("shortlisted")} disabled={busy !== null || application.status === "shortlisted"}>
              {busy === "shortlisted" ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
              {t("shortlist")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
