"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { createSeedState } from "@/data/archive";
import { ROLE_COOKIE } from "@/lib/constants";
import { setCookie } from "@/lib/cookies";
import { getPeriodKey } from "@/lib/format";
import { uid } from "@/lib/id";
import { createServices, type Services } from "@/services";
import type { User } from "@/types";
import { loadPersisted, savePersisted } from "./persist";
import { appReducer, createInitialState } from "./reducer";
import type { AppState } from "./types";

class StateHolder {
  constructor(private value: AppState) {}
  get() {
    return this.value;
  }
  set(value: AppState) {
    this.value = value;
  }
}

const StateContext = createContext<AppState | null>(null);
const ServicesContext = createContext<Services | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, () => createInitialState(createSeedState()));

  const [holder] = useState(() => new StateHolder(state));
  useEffect(() => {
    holder.set(state);
  }, [holder, state]);

  const services = useMemo(() => createServices({ getState: () => holder.get(), dispatch }), [holder]);

  useEffect(() => {
    dispatch({ type: "HYDRATE", state: loadPersisted() ?? createSeedState() });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated, ...data } = state;
    void hydrated;
    savePersisted(data);
  }, [state]);

  const sessionUserId = state.sessionUserId;
  const hydrated = state.hydrated;
  useEffect(() => {
    if (!hydrated) return;
    const role = holder.get().users.find((u) => u.id === sessionUserId)?.role;
    if (role) setCookie(ROLE_COOKIE, role);
  }, [hydrated, sessionUserId, holder]);

  useEffect(() => {
    if (!hydrated || !sessionUserId) return;
    const sync = () =>
      dispatch({
        type: "SYNC_POINTS_PERIOD",
        userId: sessionUserId,
        periodKey: getPeriodKey(),
        logId: uid("pl"),
        notificationId: uid("n"),
        now: new Date().toISOString(),
      });
    sync();
    window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, [hydrated, sessionUserId]);

  return (
    <ServicesContext.Provider value={services}>
      <StateContext.Provider value={state}>{children}</StateContext.Provider>
    </ServicesContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(StateContext);
  if (!value) throw new Error("useAppState must be used inside AppStoreProvider");
  return value;
}

export function useServices() {
  const value = useContext(ServicesContext);
  if (!value) throw new Error("useServices must be used inside AppStoreProvider");
  return value;
}

export function useHydrated() {
  return useAppState().hydrated;
}

export function useCurrentUser(): User | null {
  const { users, sessionUserId } = useAppState();
  return useMemo(() => users.find((u) => u.id === sessionUserId) ?? null, [users, sessionUserId]);
}
