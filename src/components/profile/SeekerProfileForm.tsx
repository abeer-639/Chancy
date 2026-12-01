"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { CvPicker } from "@/components/applications/CvPicker";
import { FieldSelect } from "@/components/auth/FieldSelect";
import { FormAlert } from "@/components/auth/FormAlert";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { seekerProfileSchema, type SeekerProfileValues } from "@/lib/validators/profile";
import { getErrorCode } from "@/services";
import { useHydrated, useServices } from "@/store/AppStoreProvider";
import type { User } from "@/types";
import { AvatarPicker } from "./AvatarPicker";
import { SkillsInput } from "./SkillsInput";

export function SeekerProfileForm({ user }: { user: User }) {
  const t = useTranslations("profile");
  const tAuth = useTranslations("auth");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const { auth, storage } = useServices();
  const hydrated = useHydrated();
  const [serverError, setServerError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const profile = user.seekerProfile;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SeekerProfileValues>({
    resolver: zodResolver(seekerProfileSchema),
    defaultValues: {
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      field: user.field,
      isBeginner: !!user.isBeginner,
      bio: profile?.bio ?? "",
      skills: profile?.skills ?? [],
      linkedin: profile?.links.linkedin ?? "",
      github: profile?.links.github ?? "",
      portfolio: profile?.links.portfolio ?? "",
      defaultCvName: profile?.defaultCvName ?? "",
      avatarUrl: user.avatarUrl,
    },
  });

  const cvName = useWatch({ control, name: "defaultCvName" });
  const avatarUrl = useWatch({ control, name: "avatarUrl" });
  const firstName = useWatch({ control, name: "firstName" });
  const message = (key?: string) => (key ? tv(key) : undefined);

  const pickCv = (file: File) => {
    try {
      const stored = storage.previewCv(file);
      storage.release(stored.url); // only the name is kept in this demo
      setFileError(null);
      setValue("defaultCvName", stored.name, { shouldDirty: true });
    } catch (error) {
      setFileError(tErrors(getErrorCode(error)));
    }
  };

  const submit = async (values: SeekerProfileValues) => {
    setServerError(null);
    try {
      await auth.updateProfile(user.id, {
        firstName: values.firstName,
        lastName: values.lastName,
        field: values.field,
        isBeginner: values.isBeginner,
        avatarUrl: values.avatarUrl,
        seekerProfile: {
          bio: values.bio || undefined,
          skills: values.skills,
          links: {
            linkedin: values.linkedin || undefined,
            github: values.github || undefined,
            portfolio: values.portfolio || undefined,
          },
          defaultCvName: values.defaultCvName || undefined,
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
      <AvatarPicker name={firstName} value={avatarUrl} onChange={(url) => setValue("avatarUrl", url, { shouldDirty: true })} />

      <section className="grid gap-5 sm:grid-cols-2">
        <Field label={tAuth("firstName")} error={message(errors.firstName?.message)}>
          {(props) => <Input {...props} {...register("firstName")} />}
        </Field>
        <Field label={tAuth("lastName")} error={message(errors.lastName?.message)}>
          {(props) => <Input {...props} {...register("lastName")} />}
        </Field>
        <Field label={tAuth("field")} error={message(errors.field?.message)}>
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
        <Field label={t("email")}>{(props) => <Input {...props} value={user.email} readOnly dir="ltr" className="text-start" />}</Field>
      </section>

      <Controller
        control={control}
        name="isBeginner"
        render={({ field }) => (
          <div className="soft-well flex items-start gap-3 rounded-xl p-3.5">
            <Checkbox id="profile-beginner" checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} className="mt-0.5" />
            <div className="space-y-1">
              <Label htmlFor="profile-beginner" className="cursor-pointer">
                {tAuth("beginnerLabel")}
              </Label>
              <p className="text-xs leading-relaxed text-muted-foreground">{tAuth("beginnerHint")}</p>
            </div>
          </div>
        )}
      />

      <section className="space-y-5">
        <Field label={t("bio")} hint={t("bioHint")} error={message(errors.bio?.message)}>
          {(props) => <Textarea {...props} maxLength={500} placeholder={t("bioPlaceholder")} {...register("bio")} />}
        </Field>

        <Field label={t("skills")} hint={t("skillsHint")}>
          {(props) => (
            <Controller
              control={control}
              name="skills"
              render={({ field }) => <SkillsInput id={props.id} value={field.value} onChange={(skills) => setValue("skills", skills, { shouldDirty: true })} />}
            />
          )}
        </Field>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <Field label="LinkedIn" error={message(errors.linkedin?.message)}>
          {(props) => <Input {...props} dir="ltr" className="text-start" placeholder="https://linkedin.com/in/…" {...register("linkedin")} />}
        </Field>
        <Field label="GitHub" error={message(errors.github?.message)}>
          {(props) => <Input {...props} dir="ltr" className="text-start" placeholder="https://github.com/…" {...register("github")} />}
        </Field>
        <Field label={t("portfolio")} error={message(errors.portfolio?.message)}>
          {(props) => <Input {...props} dir="ltr" className="text-start" placeholder="https://…" {...register("portfolio")} />}
        </Field>
      </section>

      <Field label={t("defaultCv")} hint={t("defaultCvHint")} error={fileError ?? undefined}>
        {(props) => (
          <CvPicker
            id={props.id}
            value={cvName}
            invalid={props["aria-invalid"]}
            describedBy={props["aria-describedby"]}
            onPick={pickCv}
            onUseSaved={() => undefined}
            onClear={() => setValue("defaultCvName", "", { shouldDirty: true })}
          />
        )}
      </Field>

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
