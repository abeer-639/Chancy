import { MIN_WITHDRAWAL_USD, POINTS_PER_USD } from "@/lib/constants";
import { uid } from "@/lib/id";
import type { WithdrawMethod } from "@/types";
import type { ServiceContext } from "./context";
import { ServiceError } from "./errors";
import { simulate } from "./simulate";

export interface WithdrawInput {
  userId: string;
  /** Whole USD. */
  usd: number;
  method: WithdrawMethod;
  /** Phone number, plus the recipient's name for the transfer offices. */
  account: string;
}

export function createWalletService({ getState, dispatch }: ServiceContext) {
  const seekerWallet = (userId: string) => {
    const user = getState().users.find((u) => u.id === userId);
    if (!user || user.role !== "seeker") throw new ServiceError("forbidden");
    return user.wallet ?? { balance: 0, log: [] };
  };

  return {
    /** Pays the reward of a submitted task into the wallet. Instant and idempotent (the reducer ignores a repeat). */
    creditTask(userId: string, taskId: string, amount: number) {
      dispatch({
        type: "WALLET_CREDIT_TASK",
        userId,
        taskId,
        amount,
        entryId: uid("w"),
        now: new Date().toISOString(),
      });
    },

    /** Turns wallet dollars into application points: every 1 USD becomes POINTS_PER_USD points. */
    convertToPoints(userId: string, usd: number) {
      return simulate(() => {
        const wallet = seekerWallet(userId);
        if (!Number.isInteger(usd) || usd < 1 || usd > wallet.balance) throw new ServiceError("insufficient_balance");
        dispatch({
          type: "WALLET_CONVERT",
          userId,
          usd,
          entryId: uid("w"),
          logId: uid("pl"),
          now: new Date().toISOString(),
        });
        return usd * POINTS_PER_USD;
      });
    },

    /** Mock withdrawal request. Allowed from MIN_WITHDRAWAL_USD; nothing is really transferred. */
    withdraw({ userId, usd, method, account }: WithdrawInput) {
      return simulate(() => {
        const wallet = seekerWallet(userId);
        if (!Number.isInteger(usd) || usd < MIN_WITHDRAWAL_USD) throw new ServiceError("below_minimum");
        if (usd > wallet.balance) throw new ServiceError("insufficient_balance");
        dispatch({
          type: "WALLET_WITHDRAW",
          userId,
          usd,
          method,
          account,
          entryId: uid("w"),
          now: new Date().toISOString(),
        });
      });
    },
  };
}
