"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FormAlert } from "@/components/auth/FormAlert";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MAX_CV_SIZE_BYTES } from "@/lib/constants";
import { createApplicationSchema, MAX_ANSWER_LENGTH, type ApplicationValues } from "@/lib/validators/application";
import { getErrorCode } from "@/services";
import { useHydrated, useServices } from "@/store/AppStoreProvider";
import type { Job } from "@/types";
import { CvPicker } from "./CvPicker";

interface ApplicationFormProps {
  job: Job;
  initial?: ApplicationValues;
  savedCvName?: string;
  submitLabel: string;
  submittingLabel: string;
  /** Throw a ServiceError to show it inside the form. */
  onSubmit: (values: ApplicationValues) => Promise<void>;
  onCancel?: () => void;
  footerNote?: React.ReactNode;
}

/** Used for both a new application and editing a pending one. */
export function ApplicationForm({
  job,
  initial,
  savedCvName,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
  footerNote,
}: ApplicationFormProps) {
  const t = useTranslations("apply");
  const tCommon = useTranslations("applications");
  const tv = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const { storage } = useServices();
  const hydrated = useHydrated();
  const [serverError, setServerError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const schema = useMemo(() => createApplicationSchema(), []);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      answers: job.questions.map((_, i) => initial?.answers[i] ?? ""),
      cvName: initial?.cvName ?? savedCvName ?? "",
    },
  });

  const cvName = useWatch({ control, name: "cvName" });
  const message = (key?: string) => (key ? tv(key) : undefined);

  const pickFile = (file: File) => {
    try {
      const stored = storage.previewCv(file); // validates type (PDF) and size (5MB)
      storage.release(stored.url); // only the name is kept; nothing is uploaded in this demo
      setFileError(null);
      setValue("cvName", stored.name, { shouldValidate: true });
    } catch (error) {
      setFileError(tErrors(getErrorCode(error)));
    }
  };

  const submit = async (values: ApplicationValues) => {
    setServerError(null);
    try {
      await onSubmit({ ...values, answers: values.answers.map((a) => a.trim()) });
    } catch (error) {
      setServerError(tErrors(getErrorCode(error)));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-6">
      {job.questions.map((question, index) => (
        <Field key={index} label={`${index + 1}. ${question}`} error={message(errors.answers?.[index]?.message)}>
          {(props) => (
            <Textarea
              {...props}
              maxLength={MAX_ANSWER_LENGTH}
              placeholder={t("answerPlaceholder")}
              {...register(`answers.${index}` as const)}
            />
          )}
        </Field>
      ))}

      <Field
        label={t("cvTitle")}
        hint={t("cvHint", { size: MAX_CV_SIZE_BYTES / (1024 * 1024) })}
        error={fileError ?? message(errors.cvName?.message)}
      >
        {(props) => (
          <CvPicker
            id={props.id}
            value={cvName}
            savedName={savedCvName}
            invalid={props["aria-invalid"]}
            describedBy={props["aria-describedby"]}
            onPick={pickFile}
            onUseSaved={() => {
              setFileError(null);
              setValue("cvName", savedCvName ?? "", { shouldValidate: true });
            }}
            onClear={() => {
              setFileError(null);
              setValue("cvName", "", { shouldValidate: true });
            }}
          />
        )}
      </Field>

      <FormAlert message={serverError} />
      {footerNote}

      <div className="flex flex-wrap justify-end gap-3">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
            {tCommon("cancel")}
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
