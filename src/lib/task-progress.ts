"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type TaskStatus = "accepted" | "submitted";
type Progress = Record<string, TaskStatus>;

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
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [userId],
  );

  return { progress, setStatus };
}

export function clearTaskProgress() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
  }
  window.dispatchEvent(new Event(EVENT));
}
