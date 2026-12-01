"use client";

import { ArrowLeft, ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { PriceTag } from "@/components/shared/PriceTag";
import { Button } from "@/components/ui/button";
import { SUBSCRIPTION_PRICE_USD } from "@/lib/constants";
import { MockQr } from "./MockQr";

interface PaymentStepProps {
  submitting: boolean;
  onPaid: () => void;
  onSkip: () => void;
  onBack: () => void;
}

/** Mock payment: nothing is charged and skipping does not block the flow. */
export function PaymentStep({ submitting, onPaid, onSkip, onBack }: PaymentStepProps) {
  const t = useTranslations("auth");

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h2 className="text-lg font-semibold">{t("payTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("payDescription")}</p>
      </div>

      <div className="flex flex-col items-center gap-5">
        <MockQr label={t("qrLabel")} />
        <PriceTag base={SUBSCRIPTION_PRICE_USD} suffix={t("perMonth")} />
        <p className="rounded-lg bg-muted px-3 py-1.5 text-center text-xs text-muted-foreground">{t("payNote")}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button type="button" size="lg" onClick={onPaid} disabled={submitting}>
          {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
          {t("paid")}
        </Button>
        <Button type="button" size="lg" variant="secondary" onClick={onSkip} disabled={submitting}>
          {t("skip")}
        </Button>
      </div>

      <Button type="button" variant="ghost" size="sm" onClick={onBack} disabled={submitting} className="mx-auto flex">
        <ArrowRight className="hidden rtl:block" aria-hidden="true" />
        <ArrowLeft className="rtl:hidden" aria-hidden="true" />
        {t("back")}
      </Button>
    </div>
  );
}
