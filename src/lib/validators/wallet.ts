import { z } from "zod";
import { MIN_WITHDRAWAL_USD } from "@/lib/constants";

// Messages are keys under the `validation` namespace; forms translate them.
export const WITHDRAW_METHODS = ["shamcash", "syriatel", "alharam", "alfouad", "shakhashiro"] as const;
export type WithdrawMethodKey = (typeof WITHDRAW_METHODS)[number];

/** The transfer offices also need the recipient's full name; the two cash wallets only need a phone number. */
export const OFFICE_METHODS: readonly WithdrawMethodKey[] = ["alharam", "alfouad", "shakhashiro"];

const PHONE = /^\+?[0-9][0-9\s-]{7,14}$/;

/** The amount is typed as text; whole dollars only, because task rewards and the 10-points-per-dollar rate are whole numbers. */
function checkAmount(value: string, min: number, max: number, ctx: z.RefinementCtx, minMessage: string) {
  const amount = Number(value);
  if (!value || !Number.isInteger(amount) || amount < 1) {
    ctx.addIssue({ code: "custom", path: ["amount"], message: "amountInvalid" });
  } else if (amount < min) {
    ctx.addIssue({ code: "custom", path: ["amount"], message: minMessage });
  } else if (amount > max) {
    ctx.addIssue({ code: "custom", path: ["amount"], message: "amountMax" });
  }
}

export const createConvertSchema = (balance: number) =>
  z
    .object({ amount: z.string().trim().min(1, { error: "required" }) })
    .superRefine((values, ctx) => checkAmount(values.amount, 1, balance, ctx, "amountInvalid"));

export type ConvertValues = z.infer<ReturnType<typeof createConvertSchema>>;

export const createWithdrawSchema = (balance: number) =>
  z
    .object({
      method: z.enum(WITHDRAW_METHODS, { error: "required" }),
      amount: z.string().trim().min(1, { error: "required" }),
      phone: z.string().trim().min(1, { error: "required" }),
      fullName: z.string().trim().max(80, { error: "tooLong" }),
    })
    .superRefine((values, ctx) => {
      checkAmount(values.amount, MIN_WITHDRAWAL_USD, balance, ctx, "withdrawMin");
      if (values.phone && !PHONE.test(values.phone))
        ctx.addIssue({ code: "custom", path: ["phone"], message: "phoneInvalid" });
      if (OFFICE_METHODS.includes(values.method) && !values.fullName)
        ctx.addIssue({ code: "custom", path: ["fullName"], message: "required" });
    });

export type WithdrawValues = z.infer<ReturnType<typeof createWithdrawSchema>>;
