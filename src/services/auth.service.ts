import type { JobField } from "@/config/fields";
import { ROLE_COOKIE, MONTHLY_POINTS } from "@/lib/constants";
import { deleteCookie, setCookie } from "@/lib/cookies";
import { getPeriodKey } from "@/lib/format";
import { uid } from "@/lib/id";
import type { User } from "@/types";
import type { ServiceContext } from "./context";
import { ServiceError } from "./errors";
import { simulate } from "./simulate";

export type RegisterInput =
  | {
      role: "seeker";
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      field: JobField;
      isBeginner: boolean;
    }
  | {
      role: "company";
      companyName: string;
      email: string;
      password: string;
      field: JobField;
      subscriptionActive: boolean;
    };

export function createAuthService({ getState, dispatch }: ServiceContext) {
  const openSession = (user: User) => {
    // The cookie is written before navigation so proxy.ts can read it on the next request.
    setCookie(ROLE_COOKIE, user.role);
    dispatch({ type: "LOGIN", userId: user.id });
  };

  return {
    login(email: string, password: string) {
      return simulate(() => {
        const user = getState().users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
        );
        if (!user) throw new ServiceError("invalid_credentials");
        openSession(user);
        return user;
      });
    },

    register(input: RegisterInput) {
      return simulate(() => {
        const state = getState();
        const email = input.email.trim().toLowerCase();
        if (state.users.some((u) => u.email.toLowerCase() === email)) throw new ServiceError("email_taken");

        const base = { id: uid("u"), email, password: input.password, field: input.field };
        const user: User =
          input.role === "seeker"
            ? {
                ...base,
                role: "seeker",
                firstName: input.firstName.trim(),
                lastName: input.lastName.trim(),
                isBeginner: input.isBeginner,
                points: { balance: MONTHLY_POINTS, periodKey: getPeriodKey(), log: [] },
                seekerProfile: { skills: [], links: {} },
              }
            : {
                ...base,
                role: "company",
                companyName: input.companyName.trim(),
                companyProfile: { subscriptionActive: input.subscriptionActive },
              };

        setCookie(ROLE_COOKIE, user.role);
        dispatch({ type: "REGISTER_USER", user });
        return user;
      });
    },

    /** Saves profile edits (name, bio, skills, company details...). */
    updateProfile(userId: string, patch: Partial<User>) {
      return simulate(() => {
        if (!getState().users.some((u) => u.id === userId)) throw new ServiceError("not_found");
        dispatch({ type: "UPDATE_USER", id: userId, patch });
      });
    },

    /** Mock payment: marks the company subscription as active. */
    activateSubscription(userId: string) {
      return simulate(() => {
        const user = getState().users.find((u) => u.id === userId);
        if (!user || user.role !== "company") throw new ServiceError("forbidden");
        dispatch({ type: "UPDATE_USER", id: userId, patch: { companyProfile: { ...user.companyProfile, subscriptionActive: true } } });
      });
    },

    logout() {
      deleteCookie(ROLE_COOKIE);
      dispatch({ type: "LOGOUT" });
    },
  };
}
