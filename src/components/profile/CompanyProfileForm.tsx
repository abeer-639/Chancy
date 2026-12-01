"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, CreditCard, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormAlert } from "@/components/auth/FormAlert";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COMPANY_SIZES, companyProfileSchema, type CompanyProfileValues } from "@/lib/validators/profile";
import { getErrorCode } from "@/services";
import { useHydrated, useServices } from "@/store/AppStoreProvider";
import type { User } from "@/types";
import { AvatarPicker } from "./AvatarPicker";

export function CompanyProfileForm({ user }: { user: User }) {
  const t = useTranslations("profile");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const tAuth = useTranslations("auth");
  const { auth } = useServices();
  const hydrated = useHydrated();
  const [serverError, setServerError] = useState<string | null>(null);
  const profile = user.companyProfile;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CompanyProfileValues>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: {
      companyName: user.companyName ?? "",
      description: profile?.description ?? "",
      website: profile?.website ?? "",
      size: profile?.size ?? "",
      location: profile?.location ?? "",
      avatarUrl: user.avatarUrl,
    },
  });

  const avatarUrl = useWatch({ control, name: "avatarUrl" });
  const companyName = useWatch({ control, name: "companyName" });
  const message = (key?: string) => (key ? tv(key) : undefined);
  const subscribed = !!profile?.subscriptionActive;

  const submit = async (values: CompanyProfileValues) => {
    setServerError(null);
    try {
      await auth.updateProfile(user.id, {
        companyName: values.companyName,
        avatarUrl: values.avatarUrl,
        companyProfile: {
          subscriptionActive: subscribed,
          description: values.description || undefined,
          website: values.website || undefined,
          size: values.size || undefined,
          location: values.location || undefined,
        },
      });
      toast.success(t("saved"));
      reset(values);
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-8">
      <AvatarPicker name={companyName} value={avatarUrl} onChange={(url) => setValue("avatarUrl", url, { shouldDirty: true })} />

      <section className="grid gap-5 sm:grid-cols-2">
        <Field label={tAuth("companyName")} error={message(errors.companyName?.message)}>
          {(props) => <Input {...props} {...register("companyName")} />}
        </Field>
        <Field label={t("email")}>{(props) => <Input {...props} value={user.email} readOnly dir="ltr" className="text-start" />}</Field>
        <Field label={t("website")} error={message(errors.website?.message)}>
          {(props) => <Input {...props} dir="ltr" className="text-start" placeholder="https://…" {...register("website")} />}
        </Field>
        <Field label={t("location")} error={message(errors.location?.message)}>
          {(props) => <Input {...props} {...register("location")} />}
        </Field>
        <Field label={t("size")}>
          {(props) => (
            <Controller
              control={control}
              name="size"
              render={({ field }) => (
                <Select value={field.value || undefined} onValueChange={field.onChange}>
                  <SelectTrigger id={props.id}>
                    <SelectValue placeholder={t("sizePlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    {COMPANY_SIZES.map((size) => (
                      <SelectItem key={size} value={size}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          )}
        </Field>
      </section>

      <Field label={t("about")} hint={t("aboutHint")} error={message(errors.description?.message)}>
        {(props) => <Textarea {...props} maxLength={500} {...register("description")} />}
      </Field>

      {subscribed ? (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-aurora/10 px-3 py-1 font-medium text-aurora">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            {t("subscriptionActive")}
          </span>
          {t("subscriptionActiveHint")}
        </p>
      ) : (
        <section className="soft-well flex items-start gap-3 rounded-2xl p-4">
          <CreditCard className="mt-0.5 size-5 shrink-0 text-nebula" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-medium">{t("subscriptionInactive")}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">{t("subscriptionInactiveHint")}</p>
          </div>
        </section>
      )}

      <FormAlert message={serverError} />

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={!hydrated || isSubmitting}>
          {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
          {isSubmitting ? t("saving") : t("save")}
        </Button>
      </div>
    </form>
  );
}
