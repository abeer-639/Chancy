import { z } from "zod";
import { JOB_FIELDS } from "@/config/fields";
import { MAX_QUESTIONS } from "@/lib/constants";

// Messages are keys under the `validation` namespace; forms translate them.
export const MAX_REQUIREMENTS = 10;

const listItem = (max: number) => z.object({ value: z.string().trim().min(1, { error: "required" }).max(max, { error: "tooLong" }) });

export const jobSchema = z
  .object({
    title: z.string().trim().min(1, { error: "required" }).max(80, { error: "tooLong" }),
    field: z.enum(JOB_FIELDS, { error: "required" }),
    salaryMin: z.string().trim().min(1, { error: "required" }),
    salaryMax: z.string().trim().min(1, { error: "required" }),
    description: z.string().trim().min(1, { error: "required" }).max(2000, { error: "tooLong" }),
    requirements: z.array(listItem(200)).min(1, { error: "requirementsMin" }).max(MAX_REQUIREMENTS),
    questions: z.array(listItem(200)).max(MAX_QUESTIONS),
    isBeginnerFriendly: z.boolean(),
    imageUrl: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    const min = Number(values.salaryMin);
    const max = Number(values.salaryMax);
    if (values.salaryMin && (!Number.isFinite(min) || min < 0)) ctx.addIssue({ code: "custom", path: ["salaryMin"], message: "salaryInvalid" });
    if (values.salaryMax && (!Number.isFinite(max) || max < 0)) ctx.addIssue({ code: "custom", path: ["salaryMax"], message: "salaryInvalid" });
    if (Number.isFinite(min) && Number.isFinite(max) && min > max) ctx.addIssue({ code: "custom", path: ["salaryMax"], message: "salaryRange" });
  });

export type JobValues = z.infer<typeof jobSchema>;
