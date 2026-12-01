import { z } from "zod";
import { JOB_FIELDS } from "@/config/fields";

// Messages are keys under the `validation` namespace; forms translate them.
export const MAX_SKILLS = 12;
export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "200+"] as const;

const optionalUrl = z
  .string()
  .trim()
  .max(200, { error: "tooLong" })
  .refine((value) => value === "" || /^https?:\/\/\S+\.\S+$/.test(value), { error: "urlInvalid" });

export const seekerProfileSchema = z.object({
  firstName: z.string().trim().min(1, { error: "required" }).max(40, { error: "tooLong" }),
  lastName: z.string().trim().min(1, { error: "required" }).max(40, { error: "tooLong" }),
  field: z.enum(JOB_FIELDS, { error: "required" }),
  isBeginner: z.boolean(),
  bio: z.string().trim().max(500, { error: "tooLong" }),
  skills: z.array(z.string().trim().min(1).max(30)).max(MAX_SKILLS),
  linkedin: optionalUrl,
  github: optionalUrl,
  portfolio: optionalUrl,
  defaultCvName: z.string(),
  avatarUrl: z.string().optional(),
});

export const companyProfileSchema = z.object({
  companyName: z.string().trim().min(1, { error: "required" }).max(60, { error: "tooLong" }),
  description: z.string().trim().max(500, { error: "tooLong" }),
  website: optionalUrl,
  size: z.string(),
  location: z.string().trim().max(60, { error: "tooLong" }),
  avatarUrl: z.string().optional(),
});

export type SeekerProfileValues = z.infer<typeof seekerProfileSchema>;
export type CompanyProfileValues = z.infer<typeof companyProfileSchema>;
