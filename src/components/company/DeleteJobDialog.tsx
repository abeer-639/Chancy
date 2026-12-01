"use client";

import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getErrorCode } from "@/services";
import { useServices } from "@/store/AppStoreProvider";

interface DeleteJobDialogProps {
  jobId: string;
  jobTitle: string;
  applicationsCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteJobDialog({ jobId, jobTitle, applicationsCount, open, onOpenChange }: DeleteJobDialogProps) {
  const t = useTranslations("myJobs");
  const tApps = useTranslations("applications");
  const tErrors = useTranslations("errors");
  const { jobs } = useServices();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await jobs.remove(jobId);
      toast.success(t("deleted"));
      onOpenChange(false);
    } catch (error) {
      toast.error(tErrors(getErrorCode(error)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? undefined : onOpenChange(next))}>
      <DialogContent closeLabel={tApps("close")} className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("deleteTitle")}</DialogTitle>
          <DialogDescription>{t("deleteDescription", { job: jobTitle, count: applicationsCount })}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
            {tApps("cancel")}
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={busy}>
            {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
            {busy ? tApps("deleting") : t("deleteConfirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
