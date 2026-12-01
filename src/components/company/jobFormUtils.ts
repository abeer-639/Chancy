import type { JobValues } from "@/lib/validators/job";
import type { NewJobInput } from "@/services/jobs.service";
import type { Job } from "@/types";

export const EMPTY_JOB_VALUES: JobValues = {
  title: "",
  field: undefined as unknown as JobValues["field"],
  salaryMin: "",
  salaryMax: "",
  description: "",
  requirements: [{ value: "" }],
  questions: [],
  isBeginnerFriendly: false,
  imageUrl: undefined,
};

export function jobToValues(job: Job): JobValues {
  return {
    title: job.title,
    field: job.field,
    salaryMin: String(job.salary.min),
    salaryMax: String(job.salary.max),
    description: job.description,
    requirements: job.requirements.map((value) => ({ value })),
    questions: job.questions.map((value) => ({ value })),
    isBeginnerFriendly: job.isBeginnerFriendly,
    imageUrl: job.imageUrl,
  };
}

export function valuesToJobInput(values: JobValues, companyName: string, discountCode?: string): NewJobInput {
  return {
    companyName,
    title: values.title.trim(),
    field: values.field,
    salary: { min: Number(values.salaryMin), max: Number(values.salaryMax), currency: "USD" },
    description: values.description.trim(),
    requirements: values.requirements.map((r) => r.value.trim()),
    questions: values.questions.map((q) => q.value.trim()),
    isBeginnerFriendly: values.isBeginnerFriendly,
    imageUrl: values.imageUrl,
    discountCode,
  };
}
