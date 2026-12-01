"use client";

import { useOptimistic, useTransition } from "react";

/**
 * Flips a boolean instantly (useOptimistic) while `action` runs against the fake network.
 * If `action` throws, React rolls the value back on its own and `onError` is called.
 */
export function useOptimisticToggle(value: boolean, action: () => Promise<void>, onError?: (error: unknown) => void) {
  const [optimistic, setOptimistic] = useOptimistic(value, (_current, next: boolean) => next);
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    startTransition(async () => {
      setOptimistic(!optimistic);
      try {
        await action();
      } catch (error) {
        onError?.(error);
      }
    });
  };

  return { value: optimistic, pending, toggle };
}
