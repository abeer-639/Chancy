import { createSeedState } from "@/data/archive";
import { ROLE_COOKIE } from "@/lib/constants";
import { deleteCookie } from "@/lib/cookies";
import type { ServiceContext } from "./context";

export function createSystemService({ dispatch }: ServiceContext) {
  return {
    /** Restores the original demo data and signs everyone out. */
    resetDemo() {
      deleteCookie(ROLE_COOKIE);
      dispatch({ type: "RESET_DEMO", state: createSeedState() });
    },
  };
}
