"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { JobValues } from "@/lib/validators/job";
import { useServices } from "@/store/AppStoreProvider";
import type { Job } from "@/types";
import { JobForm } from "./JobForm";
import { jobToValues, valuesToJobInput } from "./jobFormUtils";

interface EditJobDialogProps {
  job: Job;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditJobDialog({ job, open, onOpenChange }: EditJobDialogProps) {
  const t = useTranslations("myJobs");
  const tForm = useTranslations("jobForm");
  const tApps = useTranslations("applications");
  const { jobs } = useServices();

  const handleSubmit = async (values: JobValues) => {
    await jobs.update(job.id, valuesToJobInput(values, job.companyName));
    toast.success(t("saved"));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={tApps("close")} className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("editTitle")}</DialogTitle>
          <DialogDescription>{job.title}</DialogDescription>
        </DialogHeader>
        <JobForm
          initial={jobToValues(job)}
          submitLabel={tApps("save")}
          submittingLabel={tForm("publishing")}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
