import { uid } from "@/lib/id";
import type { Favorite } from "@/types";
import type { ServiceContext } from "./context";
import { simulate } from "./simulate";

export function createFavoritesService({ getState, dispatch }: ServiceContext) {
  return {
    list(userId: string, kind: Favorite["kind"]) {
      return simulate(() => getState().favorites.filter((f) => f.userId === userId && f.kind === kind));
    },

    toggle(userId: string, kind: Favorite["kind"], targetId: string) {
      return simulate(() => {
        dispatch({ type: "TOGGLE_FAVORITE", favoriteId: uid("f"), userId, kind, targetId });
      });
    },
  };
}
