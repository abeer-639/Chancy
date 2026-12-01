"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Repeat2, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormAlert } from "@/components/auth/FormAlert";
import { CountUp } from "@/components/motion/CountUp";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { POINTS_PER_USD } from "@/lib/constants";
import { formatMoney, formatNumber } from "@/lib/format";
import { createConvertSchema, type ConvertValues } from "@/lib/validators/wallet";
import { getErrorCode } from "@/services";
import { useServices } from "@/store/AppStoreProvider";
import type { Locale } from "@/types";

interface ConvertFormProps {
  userId: string;
  balance: number;
  points: number;
}

/** Turns wallet dollars into application points (1 USD = 10 points). */
export function ConvertForm({ userId, balance, points }: ConvertFormProps) {
  const t = useTranslations("wallet");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const locale = useLocale() as Locale;
  const { wallet } = useServices();
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => createConvertSchema(balance), [balance]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ConvertValues>({ resolver: zodResolver(schema), defaultValues: { amount: "" } });

  const typed = Number(useWatch({ control, name: "amount" }));
  const preview = Number.isInteger(typed) && typed >= 1 ? Math.min(typed, balance) * POINTS_PER_USD : 0;

  const onSubmit = async (values: ConvertValues) => {
    setServerError(null);
    const usd = Number(values.amount);
    try {
      const added = await wallet.convertToPoints(userId, usd);
      toast.success(t("converted", { usd: formatMoney(usd), points: formatNumber(added, locale) }));
      reset({ amount: "" });
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    }
  };

  const message = (key?: string) => (key ? tv(key, { max: formatMoney(balance) }) : undefined);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Repeat2 className="size-5 text-aurora" aria-hidden="true" />
          {t("convertTitle")}
        </h2>
        <span className="soft-well inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <Zap className="size-3.5 text-aurora" aria-hidden="true" />
          {t("applicationPoints")}: <CountUp value={points} className="font-bold" />
        </span>
      </div>
      <p className="text-sm leading-7 text-muted-foreground">
        {t("convertText", { rate: formatNumber(POINTS_PER_USD, locale) })}
      </p>

      {balance < 1 ? (
        <p className="soft-well rounded-2xl p-4 text-sm text-muted-foreground">{t("emptyBalance")}</p>
      ) : (
        <>
          <Field label={t("amountLabel")} error={message(errors.amount?.message)} hint={t("amountHint")}>
            {(props) => (
              <div className="flex gap-2">
                <Input
                  {...props}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={balance}
                  step={1}
                  dir="ltr"
                  className="text-start"
                  placeholder="5"
                  {...register("amount")}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setValue("amount", String(balance), { shouldValidate: true })}
                >
                  {t("convertAll")}
                </Button>
              </div>
            )}
          </Field>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {preview > 0 ? t("convertPreview", { points: formatNumber(preview, locale) }) : "\u00a0"}
          </p>
          <FormAlert message={serverError} />
          <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
            {isSubmitting ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Repeat2 aria-hidden="true" />
            )}
            {isSubmitting ? t("converting") : t("convertSubmit")}
          </Button>
        </>
      )}
    </form>
  );
}
