import { z } from "zod";

// Messages are keys under the `validation` namespace; forms translate them.
const required = { error: "required" };

export const contactSchema = z.object({
  name: z.string().trim().min(1, required).max(80, { error: "tooLong" }),
  email: z.string().trim().min(1, required).pipe(z.email({ error: "email" })),
  subject: z.string().trim().min(1, required).max(120, { error: "tooLong" }),
  message: z.string().trim().min(1, required).min(10, { error: "messageMin" }).max(1000, { error: "tooLong" }),
});

export type ContactValues = z.infer<typeof contactSchema>;
