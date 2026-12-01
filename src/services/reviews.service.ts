import { uid } from "@/lib/id";
import type { SiteReview } from "@/types";
import type { ServiceContext } from "./context";
import { ServiceError } from "./errors";
import { simulate } from "./simulate";

export interface ReviewInput {
  userId: string;
  rating: SiteReview["rating"];
  comment?: string;
}

export function createReviewsService({ getState, dispatch }: ServiceContext) {
  return {
    /** Adds the signed-in user's rating of the site. One review per user. */
    add({ userId, rating, comment }: ReviewInput) {
      return simulate(() => {
        const state = getState();
        if (!state.users.some((u) => u.id === userId)) throw new ServiceError("forbidden");
        if (state.reviews.some((r) => r.userId === userId)) throw new ServiceError("already_reviewed");
        const review: SiteReview = {
          id: uid("r"),
          userId,
          rating,
          comment: comment?.trim() || undefined,
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: "ADD_REVIEW", review });
        return review;
      });
    },
  };
}
