"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { FieldSelect } from "@/components/auth/FieldSelect";
import { FormAlert } from "@/components/auth/FormAlert";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_QUESTIONS } from "@/lib/constants";
import { jobSchema, MAX_REQUIREMENTS, type JobValues } from "@/lib/validators/job";
import { getErrorCode } from "@/services";
import { useHydrated, useServices } from "@/store/AppStoreProvider";
import { EMPTY_JOB_VALUES } from "./jobFormUtils";
import { StringListEditor } from "./StringListEditor";

// How many example texts exist in messages/ar.json under jobForm.requirementExamples / questionExamples.
const REQUIREMENT_EXAMPLES = 5;
const QUESTION_EXAMPLES = 5;

interface JobFormProps {
  initial?: JobValues;
  submitLabel: string;
  submittingLabel: string;
  /** Throw a ServiceError to show it inside the form. */
  onSubmit: (values: JobValues) => Promise<void>;
  onCancel?: () => void;
}

/** Used for adding a job and for editing one. */
export function JobForm({ initial = EMPTY_JOB_VALUES, submitLabel, submittingLabel, onSubmit, onCancel }: JobFormProps) {
  const t = useTranslations("jobForm");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const tApps = useTranslations("applications");
  const { storage } = useServices();
  const hydrated = useHydrated();
  const [serverError, setServerError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<JobValues>({ resolver: zodResolver(jobSchema), defaultValues: initial });

  const requirements = useFieldArray({ control, name: "requirements" });
  const questions = useFieldArray({ control, name: "questions" });
  const imageUrl = useWatch({ control, name: "imageUrl" });
  const message = (key?: string) => (key ? tv(key) : undefined);

  const pickImage = async (file: File) => {
    try {
      setImageError(null);
      setValue("imageUrl", await storage.imageToDataUrl(file));
    } catch (error) {
      setImageError(tErrors(getErrorCode(error)));
    }
  };

  const submit = async (values: JobValues) => {
    setServerError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-8">
      <section className="space-y-5">
        <Field label={t("title")} error={message(errors.title?.message)}>
          {(props) => <Input {...props} placeholder={t("titlePlaceholder")} {...register("title")} />}
        </Field>

        <div className="grid gap-5 sm:grid-cols-3">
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
          <Field label={t("salaryMin")} error={message(errors.salaryMin?.message)}>
            {(props) => (
              <Input {...props} type="number" inputMode="numeric" min={0} step={50} dir="ltr" className="text-start" placeholder="800" {...register("salaryMin")} />
            )}
          </Field>
          <Field label={t("salaryMax")} error={message(errors.salaryMax?.message)}>
            {(props) => (
              <Input {...props} type="number" inputMode="numeric" min={0} step={50} dir="ltr" className="text-start" placeholder="1500" {...register("salaryMax")} />
            )}
          </Field>
        </div>

        <Controller
          control={control}
          name="isBeginnerFriendly"
          render={({ field }) => (
            <div className="soft-well flex items-start gap-3 rounded-xl p-3.5">
              <Checkbox
                id="job-beginner"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                className="mt-0.5"
              />
              <div className="space-y-1">
                <Label htmlFor="job-beginner" className="cursor-pointer">
                  {t("beginnerLabel")}
                </Label>
                <p className="text-xs leading-relaxed text-muted-foreground">{t("beginnerHint")}</p>
              </div>
            </div>
          )}
        />
      </section>

      <section className="space-y-5">
        <Field label={t("description")} error={message(errors.description?.message)}>
          {(props) => <Textarea {...props} className="min-h-36" placeholder={t("descriptionPlaceholder")} {...register("description")} />}
        </Field>

        <StringListEditor
          label={t("requirements")}
          ids={requirements.fields.map((f) => f.id)}
          register={(i) => register(`requirements.${i}.value` as const)}
          itemError={(i) => message(errors.requirements?.[i]?.value?.message)}
          listError={message(errors.requirements?.root?.message ?? errors.requirements?.message)}
          max={MAX_REQUIREMENTS}
          placeholder={(i) => t(`requirementExamples.${(i % REQUIREMENT_EXAMPLES) + 1}`)}
          addLabel={t("addRequirement")}
          removeLabel={t("remove")}
          itemLabel={(i) => t("requirementN", { n: i + 1 })}
          onAdd={() => requirements.append({ value: "" })}
          onRemove={(i) => requirements.remove(i)}
        />

        <StringListEditor
          label={t("questions", { max: MAX_QUESTIONS })}
          hint={t("questionsHint")}
          ids={questions.fields.map((f) => f.id)}
          register={(i) => register(`questions.${i}.value` as const)}
          itemError={(i) => message(errors.questions?.[i]?.value?.message)}
          max={MAX_QUESTIONS}
          placeholder={(i) => t(`questionExamples.${(i % QUESTION_EXAMPLES) + 1}`)}
          addLabel={t("addQuestion")}
          removeLabel={t("remove")}
          itemLabel={(i) => t("questionN", { n: i + 1 })}
          onAdd={() => questions.append({ value: "" })}
          onRemove={(i) => questions.remove(i)}
        />
      </section>

      <section className="space-y-3">
        <p className="text-sm font-medium">{t("cover")}</p>
        {imageUrl ? (
          <div className="relative overflow-hidden rounded-2xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="" className="h-44 w-full object-cover" />
            <button
              type="button"
              onClick={() => setValue("imageUrl", undefined)}
              aria-label={t("removeCover")}
              className="bg-obsidian/80 absolute end-3 top-3 grid size-9 place-items-center rounded-xl backdrop-blur transition-colors hover:text-ember"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
        <label className="inline-flex">
          <input
            type="file"
            accept="image/*"
            className="sr-only peer"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void pickImage(file);
            }}
          />
          <span className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-secondary px-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ring">
            <ImagePlus className="size-4" aria-hidden="true" />
            {imageUrl ? t("changeCover") : t("chooseCover")}
          </span>
        </label>
        <p className="text-xs text-muted-foreground">{t("coverHint")}</p>
        {imageError ? (
          <p role="alert" className="text-xs text-ember">
            {imageError}
          </p>
        ) : null}
      </section>

      <FormAlert message={serverError} />

      <div className="flex flex-wrap justify-end gap-3">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
            {tApps("cancel")}
          </Button>
        ) : null}
        <Button type="submit" size="lg" disabled={!hydrated || isSubmitting}>
          {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
