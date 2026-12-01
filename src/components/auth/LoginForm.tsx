"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, LogIn } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "@/components/shared/Field";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginValues } from "@/lib/validators/auth";
import { getErrorCode } from "@/services";
import { useHydrated, useServices } from "@/store/AppStoreProvider";
import { FormAlert } from "./FormAlert";

export function LoginForm() {
  const t = useTranslations("auth");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const services = useServices();
  const hydrated = useHydrated();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    try {
      await services.auth.login(values.email, values.password);
      router.replace("/jobs");
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    }
  };

  const message = (key?: string) => (key ? tv(key) : undefined);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label={t("email")} error={message(errors.email?.message)}>
        {(props) => <Input {...props} type="email" autoComplete="email" dir="ltr" className="text-start" {...register("email")} />}
      </Field>
      <Field label={t("password")} error={message(errors.password?.message)}>
        {(props) => <PasswordInput {...props} autoComplete="current-password" dir="ltr" className="text-start" {...register("password")} />}
      </Field>
      <FormAlert message={serverError} />
      <Button type="submit" size="lg" className="w-full" disabled={!hydrated || isSubmitting}>
        {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <LogIn className="rtl:-scale-x-100" aria-hidden="true" />}
        {isSubmitting ? t("loggingIn") : t("submitLogin")}
      </Button>
    </form>
  );
}
