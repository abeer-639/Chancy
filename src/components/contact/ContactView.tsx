"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, LoaderCircle, Mail, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageShell } from "@/components/layout/PageShell";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site";
import { getDisplayName } from "@/lib/user";
import { contactSchema, type ContactValues } from "@/lib/validators/contact";
import { getErrorCode } from "@/services";
import { useCurrentUser, useHydrated, useServices } from "@/store/AppStoreProvider";

export function ContactView() {
  const t = useTranslations("contact");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const user = useCurrentUser();
  const services = useServices();
  const hydrated = useHydrated();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: user ? getDisplayName(user) : "", email: user?.email ?? "", subject: "", message: "" },
  });

  if (!user) return null;

  const message = (key?: string) => (key ? tv(key) : undefined);

  const onSubmit = async (values: ContactValues) => {
    setServerError(null);
    try {
      await services.contact.send(values);
      setSentTo(values.name);
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    }
  };

  return (
    <PageShell title={t("title")} description={t("description")}>
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
        <div className="glass rounded-2xl p-5 sm:p-7">
          {sentTo ? (
            <div className="space-y-4 py-4 text-center" role="status">
              <CircleCheck className="mx-auto size-10 text-aurora" aria-hidden="true" />
              <h2 className="text-xl font-semibold">{t("successTitle")}</h2>
              <p className="text-muted-foreground">{t("successText", { name: sentTo })}</p>
              <Button
                variant="secondary"
                onClick={() => {
                  reset({ name: getDisplayName(user), email: user.email, subject: "", message: "" });
                  setSentTo(null);
                }}
              >
                {t("another")}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("name")} error={message(errors.name?.message)}>
                  {(props) => <Input {...props} autoComplete="name" {...register("name")} />}
                </Field>
                <Field label={t("email")} error={message(errors.email?.message)}>
                  {(props) => <Input {...props} type="email" autoComplete="email" dir="ltr" className="text-start" {...register("email")} />}
                </Field>
              </div>
              <Field label={t("subject")} error={message(errors.subject?.message)}>
                {(props) => <Input {...props} {...register("subject")} />}
              </Field>
              <Field label={t("message")} hint={t("messageHint")} error={message(errors.message?.message)}>
                {(props) => <Textarea {...props} className="min-h-40" maxLength={1000} {...register("message")} />}
              </Field>

              <FormAlert message={serverError} />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">{t("demoNote")}</p>
                <Button type="submit" size="lg" disabled={!hydrated || isSubmitting}>
                  {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Send className="rtl:-scale-x-100" aria-hidden="true" />}
                  {isSubmitting ? t("sending") : t("send")}
                </Button>
              </div>
            </form>
          )}
        </div>

        <aside className="soft-well space-y-3 rounded-2xl p-5">
          <Mail className="size-6 text-aurora" aria-hidden="true" />
          <h2 className="font-semibold">{t("otherWaysTitle")}</h2>
          <p className="text-sm leading-7 text-muted-foreground">{t("otherWaysText")}</p>
          <a href={`mailto:${siteConfig.contact.email}`} dir="ltr" className="block text-start text-sm font-medium text-aurora underline-offset-4 hover:underline">
            {siteConfig.contact.email}
          </a>
        </aside>
      </div>
    </PageShell>
  );
}
