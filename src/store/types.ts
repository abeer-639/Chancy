import type {
  AppNotification,
  Application,
  ApplicationStatus,
  DiscountCode,
  Favorite,
  Job,
  SiteReview,
  User,
  WithdrawMethod,
} from "@/types";

export interface PersistedState {
  sessionUserId: string | null;
  users: User[];
  jobs: Job[];
  applications: Application[];
  favorites: Favorite[];
  notifications: AppNotification[];
  discountCodes: DiscountCode[];
  reviews: SiteReview[];
}

export interface AppState extends PersistedState {
  /** False on the server and until localStorage has been read on the client. */
  hydrated: boolean;
}

// Ids and timestamps are created by the services so the reducer stays pure.
export type Action =
  | { type: "HYDRATE"; state: PersistedState }
  | { type: "RESET_DEMO"; state: PersistedState }
  | { type: "LOGIN"; userId: string }
  | { type: "LOGOUT" }
  | { type: "REGISTER_USER"; user: User }
  | { type: "UPDATE_USER"; id: string; patch: Partial<User> }
  | { type: "ADD_JOB"; job: Job }
  | { type: "UPDATE_JOB"; id: string; patch: Partial<Job> }
  | { type: "DELETE_JOB"; id: string }
  | {
      type: "SUBMIT_APPLICATION";
      application: Application;
      logId: string;
      notificationId: string;
      now: string;
    }
  | { type: "UPDATE_APPLICATION"; id: string; patch: Pick<Partial<Application>, "answers" | "cvName">; now: string }
  | { type: "DELETE_APPLICATION"; id: string }
  | { type: "SET_APPLICATION_STATUS"; id: string; status: ApplicationStatus; notificationId: string; now: string }
  | { type: "TOGGLE_FAVORITE"; favoriteId: string; userId: string; kind: Favorite["kind"]; targetId: string }
  | { type: "MARK_NOTIFICATIONS_READ"; userId: string }
  | { type: "SYNC_POINTS_PERIOD"; userId: string; periodKey: string; logId: string; notificationId: string; now: string }
  | { type: "ADD_REVIEW"; review: SiteReview }
  | { type: "WALLET_CREDIT_TASK"; userId: string; taskId: string; amount: number; entryId: string; now: string }
  | { type: "WALLET_CONVERT"; userId: string; usd: number; entryId: string; logId: string; now: string }
  | {
      type: "WALLET_WITHDRAW";
      userId: string;
      usd: number;
      method: WithdrawMethod;
      account: string;
      entryId: string;
      now: string;
    };
