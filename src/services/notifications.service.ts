import { NOTIFICATIONS_LIMIT } from "@/lib/constants";
import type { ServiceContext } from "./context";
import { simulate } from "./simulate";

export function createNotificationsService({ getState, dispatch }: ServiceContext) {
  return {
    list(userId: string) {
      return simulate(() =>
        getState()
          .notifications.filter((n) => n.userId === userId)
          .slice(0, NOTIFICATIONS_LIMIT),
      );
    },

    markAllRead(userId: string) {
      dispatch({ type: "MARK_NOTIFICATIONS_READ", userId });
    },
  };
}
