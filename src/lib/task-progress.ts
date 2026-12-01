"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type TaskStatus = "accepted" | "submitted";
type Progress = Record<string, TaskStatus>;

// Task progress is a demo-only convenience kept in localStorage per user; it is not part of the app store.
const PREFIX = "chancy:tasks:";
const EVENT = "chancy:tasks-change";

const keyFor = (userId: string) => `${PREFIX}${userId}`;

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(userId: string) {
  try {
    return localStorage.getItem(keyFor(userId));
  } catch {
    return null;
  }
}

function parse(raw: string | null): Progress {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === "object" ? (value as Progress) : {};
  } catch {
    return {};
  }
}

export function useTaskProgress(userId: string) {
  // The snapshot is the raw string, so it stays referentially stable until something is written.
  const raw = useSyncExternalStore(
    subscribe,
    () => read(userId),
    () => null,
  );
  const progress = useMemo(() => parse(raw), [raw]);

  const setStatus = useCallback(
    (taskId: string, status: TaskStatus | null) => {
      const next = { ...parse(read(userId)) };
      if (status) next[taskId] = status;
      else delete next[taskId];
      try {
        localStorage.setItem(keyFor(userId), JSON.stringify(next));
      } catch {
        // Storage blocked: progress just is not remembered.
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [userId],
  );

  return { progress, setStatus };
}

/** Used by "reset demo data" so old progress does not outlive the data it belonged to. */
export function clearTaskProgress() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Nothing to clear.
  }
  window.dispatchEvent(new Event(EVENT));
}
