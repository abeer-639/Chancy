import { z } from "zod";

// Messages are keys under the `validation` namespace; forms translate them.
export const MAX_ANSWER_LENGTH = 1000;

export function createApplicationSchema() {
  return z.object({
    answers: z.array(
      z
        .string()
        .trim()
        .min(1, { error: "required" })
        .max(MAX_ANSWER_LENGTH, { error: "tooLong" }),
    ),
    cvName: z.string().min(1, { error: "cvRequired" }),
  });
}

export type ApplicationValues = z.infer<ReturnType<typeof createApplicationSchema>>;
