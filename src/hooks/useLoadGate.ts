"use client";

import { useEffect, useState } from "react";

export function useLoadGate(load: () => Promise<unknown>) {
  const [attempt, setAttempt] = useState(0);
  const [done, setDone] = useState<{ attempt: number; error: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    load()
      .then(() => {
        if (!cancelled) setDone({ attempt, error: false });
      })
      .catch(() => {
        if (!cancelled) setDone({ attempt, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [load, attempt]);

  const status: "loading" | "ready" | "error" = done?.attempt !== attempt ? "loading" : done.error ? "error" : "ready";
  return { status, retry: () => setAttempt((n) => n + 1) };
}
