"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ApplicationValues } from "@/lib/validators/application";
import { useCurrentUser, useServices } from "@/store/AppStoreProvider";
import type { Application, Job } from "@/types";
import { ApplicationForm } from "./ApplicationForm";

interface EditApplicationDialogProps {
  application: Application;
  job: Job;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Editing is free and only possible while the application is still pending. */
export function EditApplicationDialog({ application, job, open, onOpenChange }: EditApplicationDialogProps) {
  const t = useTranslations("applications");
  const tApply = useTranslations("apply");
  const { applications } = useServices();
  const user = useCurrentUser();

  const handleSubmit = async (values: ApplicationValues) => {
    await applications.update(application.id, { answers: values.answers, cvName: values.cvName });
    toast.success(t("saved"));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t("close")}>
        <DialogHeader>
          <DialogTitle>{t("editTitle")}</DialogTitle>
          <DialogDescription>{t("editDescription", { job: job.title })}</DialogDescription>
        </DialogHeader>
        <ApplicationForm
          job={job}
          initial={{ answers: application.answers, cvName: application.cvName }}
          savedCvName={user?.seekerProfile?.defaultCvName}
          submitLabel={t("save")}
          submittingLabel={tApply("submitting")}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
