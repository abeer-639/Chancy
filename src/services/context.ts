import type { Dispatch } from "react";
import type { Action, AppState } from "@/store/types";

export interface ServiceContext {
  /** Always returns the latest state (read it inside the simulated request, not before). */
  getState: () => AppState;
  dispatch: Dispatch<Action>;
}
