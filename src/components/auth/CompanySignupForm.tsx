"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/shared/Field";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { companySignupSchema, type CompanySignupValues } from "@/lib/validators/auth";
import { getErrorCode } from "@/services";
import { useHydrated, useServices } from "@/store/AppStoreProvider";
import { FieldSelect } from "./FieldSelect";
import { FormAlert } from "./FormAlert";
import { PaymentStep } from "./PaymentStep";

/** Two steps: company details, then the (mock) payment step. */
export function CompanySignupForm() {
  const t = useTranslations("auth");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const services = useServices();
  const hydrated = useHydrated();
  const [step, setStep] = useState<"details" | "payment">("details");
  const [values, setValues] = useState<CompanySignupValues | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CompanySignupValues>({
    resolver: zodResolver(companySignupSchema),
    defaultValues: { companyName: "", email: "", password: "" },
  });

  const message = (key?: string) => (key ? tv(key) : undefined);

  const finish = async (paid: boolean) => {
    if (!values) return;
    setSubmitting(true);
    setServerError(null);
    try {
      await services.auth.register({ role: "company", ...values, subscriptionActive: paid });
      toast.success(t("signupSuccess", { name: values.companyName }));
      router.replace("/jobs");
    } catch (error) {
      // Most likely "email taken": send the user back to fix the details.
      setServerError(tErrors(getErrorCode(error)));
      setStep("details");
      setSubmitting(false);
    }
  };

  if (step === "payment") {
    return <PaymentStep submitting={submitting} onPaid={() => finish(true)} onSkip={() => finish(false)} onBack={() => setStep("details")} />;
  }

  return (
    <form
      onSubmit={handleSubmit((data) => {
        setValues(data);
        setServerError(null);
        setStep("payment");
      })}
      noValidate
      className="space-y-5"
    >
      <Field label={t("companyName")} error={message(errors.companyName?.message)}>
        {(props) => <Input {...props} autoComplete="organization" {...register("companyName")} />}
      </Field>
      <Field label={t("field")} error={message(errors.field?.message)}>
        {(props) => (
          <Controller
            control={control}
            name="field"
            render={({ field }) => (
              <FieldSelect
                id={props.id}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={props["aria-invalid"]}
                describedBy={props["aria-describedby"]}
              />
            )}
          />
        )}
      </Field>
      <Field label={t("email")} error={message(errors.email?.message)}>
        {(props) => <Input {...props} type="email" autoComplete="email" dir="ltr" className="text-start" {...register("email")} />}
      </Field>
      <Field label={t("password")} error={message(errors.password?.message)} hint={t("passwordHint")}>
        {(props) => <PasswordInput {...props} autoComplete="new-password" dir="ltr" className="text-start" {...register("password")} />}
      </Field>
      <FormAlert message={serverError} />
      <Button type="submit" size="lg" className="w-full" disabled={!hydrated}>
        {t("next")}
        <ArrowLeft className="hidden rtl:block" aria-hidden="true" />
        <ArrowRight className="rtl:hidden" aria-hidden="true" />
      </Button>
    </form>
  );
}
