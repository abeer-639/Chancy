import type { Dispatch } from "react";
import type { Action, AppState } from "@/store/types";

export interface ServiceContext {
  getState: () => AppState;
  dispatch: Dispatch<Action>;
}
