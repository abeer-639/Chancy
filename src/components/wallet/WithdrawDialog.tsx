"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormAlert } from "@/components/auth/FormAlert";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MIN_WITHDRAWAL_USD } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import {
  OFFICE_METHODS,
  WITHDRAW_METHODS,
  createWithdrawSchema,
  type WithdrawMethodKey,
  type WithdrawValues,
} from "@/lib/validators/wallet";
import { getErrorCode } from "@/services";
import { useServices } from "@/store/AppStoreProvider";

interface WithdrawDialogProps {
  userId: string;
  balance: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface WithdrawFormProps {
  userId: string;
  balance: number;
  onDone: () => void;
  onBusyChange: (busy: boolean) => void;
}

/** The dialog content is unmounted while the dialog is closed, so every opening starts from a clean form. */
function WithdrawForm({ userId, balance, onDone, onBusyChange }: WithdrawFormProps) {
  const t = useTranslations("wallet");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const { wallet } = useServices();
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => createWithdrawSchema(balance), [balance]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WithdrawValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      method: undefined,
      amount: String(Math.max(balance, MIN_WITHDRAWAL_USD)),
      phone: "",
      fullName: "",
    },
  });

  const method = useWatch({ control, name: "method" }) as WithdrawMethodKey | undefined;
  const isOffice = !!method && OFFICE_METHODS.includes(method);

  const onSubmit = async (values: WithdrawValues) => {
    setServerError(null);
    onBusyChange(true);
    const usd = Number(values.amount);
    const account = isOffice ? `${values.fullName.trim()} · ${values.phone.trim()}` : values.phone.trim();
    try {
      await wallet.withdraw({ userId, usd, method: values.method, account });
      toast.success(t("withdrawn", { usd: formatMoney(usd), method: t(`methods.${values.method}`) }));
      onDone();
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    } finally {
      onBusyChange(false);
    }
  };

  const message = (key?: string) =>
    key ? tv(key, { min: formatMoney(MIN_WITHDRAWAL_USD), max: formatMoney(balance) }) : undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label={t("methodLabel")} error={message(errors.method?.message)}>
        {(props) => (
          <Controller
            control={control}
            name="method"
            render={({ field }) => (
              <Select value={field.value ?? ""} onValueChange={field.onChange}>
                <SelectTrigger
                  id={props.id}
                  onBlur={field.onBlur}
                  aria-invalid={props["aria-invalid"]}
                  aria-describedby={props["aria-describedby"]}
                >
                  <SelectValue placeholder={t("methodPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {WITHDRAW_METHODS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {t(`methods.${key}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        )}
      </Field>

      <Field label={t("withdrawAmount")} error={message(errors.amount?.message)}>
        {(props) => (
          <Input
            {...props}
            type="number"
            inputMode="numeric"
            min={MIN_WITHDRAWAL_USD}
            max={balance}
            step={1}
            dir="ltr"
            className="text-start"
            {...register("amount")}
          />
        )}
      </Field>

      {isOffice ? (
        <Field label={t("fullName")} error={message(errors.fullName?.message)}>
          {(props) => <Input {...props} autoComplete="name" {...register("fullName")} />}
        </Field>
      ) : null}

      <Field label={isOffice ? t("phoneOffice") : t("phoneCash")} error={message(errors.phone?.message)}>
        {(props) => (
          <Input
            {...props}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            className="text-start"
            placeholder="09XX XXX XXX"
            {...register("phone")}
          />
        )}
      </Field>

      <p className="text-xs leading-relaxed text-muted-foreground">{t("withdrawNote")}</p>
      <FormAlert message={serverError} />

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onDone} disabled={isSubmitting}>
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Banknote aria-hidden="true" />
          )}
          {isSubmitting ? t("withdrawing") : t("withdrawSubmit")}
        </Button>
      </div>
    </form>
  );
}

/** Withdrawal request: pick a method (two cash wallets or three transfer offices), an amount from 10 USD, and the receiving details. */
export function WithdrawDialog({ userId, balance, open, onOpenChange }: WithdrawDialogProps) {
  const t = useTranslations("wallet");
  const [busy, setBusy] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? undefined : onOpenChange(next))}>
      <DialogContent closeLabel={t("close")}>
        <DialogHeader>
          <DialogTitle>{t("withdrawTitle")}</DialogTitle>
          <DialogDescription>{t("withdrawDescription", { min: formatMoney(MIN_WITHDRAWAL_USD) })}</DialogDescription>
        </DialogHeader>
        <WithdrawForm userId={userId} balance={balance} onDone={() => onOpenChange(false)} onBusyChange={setBusy} />
      </DialogContent>
    </Dialog>
  );
}
