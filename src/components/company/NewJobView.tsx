"use client";

import { BadgeCheck, CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/PageShell";
import { SUBSCRIPTION_PRICE_USD } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import type { JobValues } from "@/lib/validators/job";
import { useCurrentUser, useServices } from "@/store/AppStoreProvider";
import { JobForm } from "./JobForm";
import { valuesToJobInput } from "./jobFormUtils";
import { PublishPaymentDialog } from "./PublishPaymentDialog";

export function NewJobView() {
  const t = useTranslations("nav");
  const tForm = useTranslations("jobForm");
  const tPublish = useTranslations("publish");
  const router = useRouter();
  const user = useCurrentUser();
  const { jobs, auth } = useServices();
  const [pending, setPending] = useState<JobValues | null>(null);

  if (!user) return null;

  const subscribed = !!user.companyProfile?.subscriptionActive;
  const companyName = user.companyName ?? user.email;

  const publish = async (values: JobValues, discountCode?: string) => {
    await jobs.create(user.id, valuesToJobInput(values, companyName, discountCode));
    toast.success(tForm("created"));
    router.push("/company/my-jobs");
  };

  // With an active subscription the job is published right away; otherwise the payment dialog opens first.
  const handleSubmit = async (values: JobValues) => {
    if (subscribed) return publish(values);
    setPending(values);
  };

  const handlePaid = async (code: string | undefined) => {
    if (!pending) return;
    await auth.activateSubscription(user.id);
    await publish(pending, code);
  };

  return (
    <PageShell title={t("newJob")} description={tForm("pageDescription")}>
      <div className="max-w-3xl space-y-5">
        {subscribed ? (
          <p className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-aurora/10 px-3 py-1 font-medium text-aurora">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              {tPublish("subscribedBadge")}
            </span>
            {tPublish("subscribedHint")}
          </p>
        ) : (
          <p className="soft-well flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed text-muted-foreground">
            <CreditCard className="mt-0.5 size-5 shrink-0 text-nebula" aria-hidden="true" />
            {tPublish("unsubscribedNote", { price: formatMoney(SUBSCRIPTION_PRICE_USD) })}
          </p>
        )}

        <div className="glass rounded-2xl p-5 sm:p-7">
          <JobForm
            submitLabel={subscribed ? tForm("publish") : tPublish("continueToPay")}
            submittingLabel={tForm("publishing")}
            onSubmit={handleSubmit}
          />
        </div>
      </div>

      <PublishPaymentDialog open={!!pending} onOpenChange={(open) => (open ? undefined : setPending(null))} onPaid={handlePaid} />
    </PageShell>
  );
}
