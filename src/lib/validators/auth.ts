import { z } from "zod";
import { JOB_FIELDS } from "@/config/fields";

// Messages are keys under the `validation` namespace; forms translate them.
const required = { error: "required" };

const email = z.string().trim().min(1, required).pipe(z.email({ error: "email" }));
const password = z.string().min(1, required).min(8, { error: "passwordMin" });
const name = z.string().trim().min(1, required);
const field = z.enum(JOB_FIELDS, required);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, required),
});

export const seekerSignupSchema = z.object({
  firstName: name,
  lastName: name,
  email,
  password,
  field,
  isBeginner: z.boolean(),
});

export const companySignupSchema = z.object({
  companyName: name,
  field,
  email,
  password,
});

export type LoginValues = z.infer<typeof loginSchema>;
export type SeekerSignupValues = z.infer<typeof seekerSignupSchema>;
export type CompanySignupValues = z.infer<typeof companySignupSchema>;
