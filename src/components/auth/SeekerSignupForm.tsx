"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/shared/Field";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { seekerSignupSchema, type SeekerSignupValues } from "@/lib/validators/auth";
import { getErrorCode } from "@/services";
import { useHydrated, useServices } from "@/store/AppStoreProvider";
import { FieldSelect } from "./FieldSelect";
import { FormAlert } from "./FormAlert";

export function SeekerSignupForm() {
  const t = useTranslations("auth");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const services = useServices();
  const hydrated = useHydrated();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SeekerSignupValues>({
    resolver: zodResolver(seekerSignupSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "", isBeginner: false },
  });

  const onSubmit = async (values: SeekerSignupValues) => {
    setServerError(null);
    try {
      const user = await services.auth.register({ role: "seeker", ...values });
      toast.success(t("signupSuccess", { name: user.firstName ?? "" }));
      router.replace("/jobs");
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    }
  };

  const message = (key?: string) => (key ? tv(key) : undefined);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("firstName")} error={message(errors.firstName?.message)}>
          {(props) => <Input {...props} autoComplete="given-name" {...register("firstName")} />}
        </Field>
        <Field label={t("lastName")} error={message(errors.lastName?.message)}>
          {(props) => <Input {...props} autoComplete="family-name" {...register("lastName")} />}
        </Field>
      </div>
      <Field label={t("email")} error={message(errors.email?.message)}>
        {(props) => <Input {...props} type="email" autoComplete="email" dir="ltr" className="text-start" {...register("email")} />}
      </Field>
      <Field label={t("password")} error={message(errors.password?.message)} hint={t("passwordHint")}>
        {(props) => <PasswordInput {...props} autoComplete="new-password" dir="ltr" className="text-start" {...register("password")} />}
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

      <Controller
        control={control}
        name="isBeginner"
        render={({ field }) => (
          <div className="soft-well flex items-start gap-3 rounded-xl p-3.5">
            <Checkbox
              id="is-beginner"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              className="mt-0.5"
            />
            <div className="space-y-1">
              <Label htmlFor="is-beginner" className="cursor-pointer">
                {t("beginnerLabel")}
              </Label>
              <p className="text-xs leading-relaxed text-muted-foreground">{t("beginnerHint")}</p>
            </div>
          </div>
        )}
      />

      <FormAlert message={serverError} />
      <Button type="submit" size="lg" className="w-full" disabled={!hydrated || isSubmitting}>
        {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
        {isSubmitting ? t("creating") : t("submitSignup")}
      </Button>
    </form>
  );
}
