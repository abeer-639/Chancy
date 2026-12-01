import type { PersistedState } from "@/store/types";
import { createApplications } from "./applications";
import { DISCOUNT_CODES, createFavorites, createNotifications, createReviews } from "./extras";
import { createJobs } from "./jobs";
import { createUsers } from "./users";

export { DEMO_PASSWORD } from "./users";

/** Fresh demo data. Dates are relative to `now` so the demo never looks stale. */
export function createSeedState(now: Date = new Date()): PersistedState {
  return {
    sessionUserId: null,
    users: createUsers(now),
    jobs: createJobs(now),
    applications: createApplications(now),
    favorites: createFavorites(),
    notifications: createNotifications(now),
    discountCodes: DISCOUNT_CODES,
    reviews: createReviews(),
  };
}
