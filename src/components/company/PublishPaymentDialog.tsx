"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { MockQr } from "@/components/auth/MockQr";
import { FormAlert } from "@/components/auth/FormAlert";
import { Field } from "@/components/shared/Field";
import { PriceTag } from "@/components/shared/PriceTag";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SUBSCRIPTION_PRICE_USD } from "@/lib/constants";
import { getErrorCode } from "@/services";
import type { PriceQuote } from "@/services/discount.service";
import { useServices } from "@/store/AppStoreProvider";

interface PublishPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after the (mock) payment; `code` is the valid discount code, if one was applied. */
  onPaid: (code: string | undefined) => Promise<void>;
}

/** Shown when a company without an active subscription publishes a job. Startups get a discount with a code. */
export function PublishPaymentDialog({ open, onOpenChange, onPaid }: PublishPaymentDialogProps) {
  const t = useTranslations("publish");
  const tAuth = useTranslations("auth");
  const tErrors = useTranslations("errors");
  const tApps = useTranslations("applications");
  const { discount } = useServices();
  const [code, setCode] = useState("");
  const [quote, setQuote] = useState<PriceQuote | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyCode = async () => {
    setCodeError(null);
    if (!code.trim()) {
      setQuote(null);
      return null;
    }
    setChecking(true);
    try {
      const result = await discount.quote(code);
      setQuote(result);
      return result;
    } catch (err) {
      setQuote(null);
      setCodeError(tErrors(getErrorCode(err)));
      return null;
    } finally {
      setChecking(false);
    }
  };

  const pay = async () => {
    setError(null);
    // A typed code that was never applied is checked first, so the price shown is the price paid.
    let applied = quote;
    if (code.trim() && quote?.code !== code.trim().toUpperCase()) {
      applied = await applyCode();
      if (!applied) return;
    }
    setPaying(true);
    try {
      await onPaid(applied?.code);
    } catch (err) {
      setError(tErrors(getErrorCode(err)));
      setPaying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (paying ? undefined : onOpenChange(next))}>
      <DialogContent closeLabel={tApps("close")} className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex flex-col items-center gap-4">
            <MockQr label={tAuth("qrLabel")} />
            <div className="space-y-1 text-center" aria-live="polite">
              <PriceTag
                base={SUBSCRIPTION_PRICE_USD}
                final={quote?.final ?? SUBSCRIPTION_PRICE_USD}
                suffix={tAuth("perMonth")}
                className="justify-center"
              />
              {quote && quote.percentOff > 0 ? <p className="text-xs text-aurora">{t("discountApplied", { percent: quote.percentOff })}</p> : null}
            </div>
          </div>

          <Field label={t("codeLabel")} hint={t("codeHint")} error={codeError ?? undefined}>
            {(props) => (
              <div className="flex gap-2">
                <Input
                  {...props}
                  dir="ltr"
                  className="text-start uppercase"
                  placeholder="STARTUP20"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setQuote(null);
                    setCodeError(null);
                  }}
                />
                <Button type="button" variant="secondary" onClick={applyCode} disabled={checking || paying}>
                  {checking ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
                  {t("apply")}
                </Button>
              </div>
            )}
          </Field>

          <p className="rounded-lg bg-muted px-3 py-1.5 text-center text-xs text-muted-foreground">{t("demoNote")}</p>

          <FormAlert message={error} />

          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={paying}>
              {tApps("cancel")}
            </Button>
            <Button size="lg" onClick={pay} disabled={paying}>
              {paying ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
              {paying ? t("publishing") : t("payAndPublish")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
