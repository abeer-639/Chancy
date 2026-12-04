import { MIN_WITHDRAWAL_USD, POINTS_PER_USD } from "@/lib/constants";
import { uid } from "@/lib/id";
import type { WithdrawMethod } from "@/types";
import type { ServiceContext } from "./context";
import { ServiceError } from "./errors";
import { simulate } from "./simulate";

export interface WithdrawInput {
  userId: string;
  usd: number;
  method: WithdrawMethod;
  account: string;
}

export function createWalletService({ getState, dispatch }: ServiceContext) {
  const seekerWallet = (userId: string) => {
    const user = getState().users.find((u) => u.id === userId);
    if (!user || user.role !== "seeker") throw new ServiceError("forbidden");
    return user.wallet ?? { balance: 0, log: [] };
  };

  return {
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
