import { MIN_WITHDRAWAL_USD, MONTHLY_POINTS, POINTS_PER_USD } from "@/lib/constants";
import type { AppNotification, User, Wallet } from "@/types";
import type { Action, AppState, PersistedState } from "./types";

const EMPTY_WALLET: Wallet = { balance: 0, log: [] };

/** Accounts created before the wallet existed have no wallet field yet. */
const walletOf = (user: User): Wallet => user.wallet ?? EMPTY_WALLET;

export function createInitialState(seed: PersistedState): AppState {
  return { ...seed, hydrated: false };
}

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "HYDRATE":
    case "RESET_DEMO":
      return { ...action.state, hydrated: true };

    case "LOGIN":
      return state.users.some((u) => u.id === action.userId) ? { ...state, sessionUserId: action.userId } : state;

    case "LOGOUT":
      return { ...state, sessionUserId: null };

    case "REGISTER_USER":
      return { ...state, users: [...state.users, action.user], sessionUserId: action.user.id };

    case "UPDATE_USER":
      return { ...state, users: state.users.map((u) => (u.id === action.id ? { ...u, ...action.patch } : u)) };

    case "ADD_JOB":
      return { ...state, jobs: [action.job, ...state.jobs] };

    case "UPDATE_JOB":
      return { ...state, jobs: state.jobs.map((j) => (j.id === action.id ? { ...j, ...action.patch } : j)) };

    case "DELETE_JOB": {
      const removedApplicationIds = new Set(
        state.applications.filter((a) => a.jobId === action.id).map((a) => a.id),
      );
      return {
        ...state,
        jobs: state.jobs.filter((j) => j.id !== action.id),
        applications: state.applications.filter((a) => a.jobId !== action.id),
        favorites: state.favorites.filter(
          (f) => !(f.kind === "job" && f.targetId === action.id) && !(f.kind === "application" && removedApplicationIds.has(f.targetId)),
        ),
      };
    }

    case "SUBMIT_APPLICATION": {
      const { application, logId, notificationId, now } = action;
      const seeker = state.users.find((u) => u.id === application.seekerId);
      const job = state.jobs.find((j) => j.id === application.jobId);
      const duplicate = state.applications.some(
        (a) => a.jobId === application.jobId && a.seekerId === application.seekerId,
      );
      // Guards mirror the service checks so state can never go negative.
      if (!seeker?.points || seeker.points.balance < 1 || !job || job.status !== "open" || duplicate) return state;

      const notification: AppNotification = {
        id: notificationId,
        userId: job.companyId,
        kind: "new-application",
        read: false,
        createdAt: now,
        meta: { job: job.title },
      };
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === seeker.id && u.points
            ? {
                ...u,
                points: {
                  ...u.points,
                  balance: u.points.balance - 1,
                  log: [{ id: logId, delta: -1, reason: "apply" as const, at: now, jobId: job.id }, ...u.points.log],
                },
              }
            : u,
        ),
        applications: [application, ...state.applications],
        notifications: [notification, ...state.notifications],
      };
    }

    case "UPDATE_APPLICATION":
      return {
        ...state,
        applications: state.applications.map((a) =>
          a.id === action.id && a.status === "pending" ? { ...a, ...action.patch, updatedAt: action.now } : a,
        ),
      };

    case "DELETE_APPLICATION":
      return {
        ...state,
        applications: state.applications.filter((a) => a.id !== action.id),
        favorites: state.favorites.filter((f) => !(f.kind === "application" && f.targetId === action.id)),
      };

    case "SET_APPLICATION_STATUS": {
      const application = state.applications.find((a) => a.id === action.id);
      if (!application || application.status === action.status) return state;
      const job = state.jobs.find((j) => j.id === application.jobId);
      const notification: AppNotification = {
        id: action.notificationId,
        userId: application.seekerId,
        kind: "status-changed",
        read: false,
        createdAt: action.now,
        meta: { job: job?.title ?? "", status: action.status },
      };
      return {
        ...state,
        applications: state.applications.map((a) =>
          a.id === action.id ? { ...a, status: action.status, updatedAt: action.now } : a,
        ),
        notifications: [notification, ...state.notifications],
      };
    }

    case "TOGGLE_FAVORITE": {
      const exists = state.favorites.some(
        (f) => f.userId === action.userId && f.kind === action.kind && f.targetId === action.targetId,
      );
      return {
        ...state,
        favorites: exists
          ? state.favorites.filter(
              (f) => !(f.userId === action.userId && f.kind === action.kind && f.targetId === action.targetId),
            )
          : [...state.favorites, { id: action.favoriteId, userId: action.userId, kind: action.kind, targetId: action.targetId }],
      };
    }

    case "MARK_NOTIFICATIONS_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) => (n.userId === action.userId ? { ...n, read: true } : n)),
      };

    case "SYNC_POINTS_PERIOD": {
      const user = state.users.find((u) => u.id === action.userId);
      if (!user?.points || user.points.periodKey === action.periodKey) return state;
      // Top up to the monthly amount, but never remove points the seeker added from the wallet.
      const renewedBalance = Math.max(user.points.balance, MONTHLY_POINTS);
      const notification: AppNotification = {
        id: action.notificationId,
        userId: user.id,
        kind: "points-renewed",
        read: false,
        createdAt: action.now,
        meta: { count: String(renewedBalance) },
      };
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === user.id && u.points
            ? {
                ...u,
                points: {
                  balance: renewedBalance,
                  periodKey: action.periodKey,
                  log: [
                    { id: action.logId, delta: renewedBalance - u.points.balance, reason: "renewal" as const, at: action.now },
                    ...u.points.log,
                  ],
                },
              }
            : u,
        ),
        notifications: [notification, ...state.notifications],
      };
    }

    case "ADD_REVIEW":
      return { ...state, reviews: [action.review, ...state.reviews] };

    case "WALLET_CREDIT_TASK": {
      const user = state.users.find((u) => u.id === action.userId);
      if (!user || user.role !== "seeker" || action.amount <= 0) return state;
      const wallet = walletOf(user);
      // One reward per task: the same task can never be paid twice.
      if (wallet.log.some((e) => e.kind === "task" && e.taskId === action.taskId)) return state;
      const entry = { id: action.entryId, kind: "task" as const, amount: action.amount, at: action.now, taskId: action.taskId };
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === user.id ? { ...u, wallet: { balance: wallet.balance + action.amount, log: [entry, ...wallet.log] } } : u,
        ),
      };
    }

    case "WALLET_CONVERT": {
      const user = state.users.find((u) => u.id === action.userId);
      if (!user?.points || user.role !== "seeker") return state;
      const wallet = walletOf(user);
      // Guards mirror the service checks so neither balance can go negative.
      if (!Number.isInteger(action.usd) || action.usd < 1 || action.usd > wallet.balance) return state;
      const points = action.usd * POINTS_PER_USD;
      const entry = { id: action.entryId, kind: "points" as const, amount: -action.usd, at: action.now, points };
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === user.id && u.points
            ? {
                ...u,
                wallet: { balance: wallet.balance - action.usd, log: [entry, ...wallet.log] },
                points: {
                  ...u.points,
                  balance: u.points.balance + points,
                  log: [{ id: action.logId, delta: points, reason: "wallet" as const, at: action.now }, ...u.points.log],
                },
              }
            : u,
        ),
      };
    }

    case "WALLET_WITHDRAW": {
      const user = state.users.find((u) => u.id === action.userId);
      if (!user || user.role !== "seeker") return state;
      const wallet = walletOf(user);
      if (!Number.isInteger(action.usd) || action.usd < MIN_WITHDRAWAL_USD || action.usd > wallet.balance) return state;
      const entry = {
        id: action.entryId,
        kind: "withdrawal" as const,
        amount: -action.usd,
        at: action.now,
        method: action.method,
        account: action.account,
      };
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === user.id ? { ...u, wallet: { balance: wallet.balance - action.usd, log: [entry, ...wallet.log] } } : u,
        ),
      };
    }

    default:
      return state;
  }
}
