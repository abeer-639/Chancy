"use client";

import { useEffect, useState } from "react";

/** Returns `value` after it has stopped changing for `delay` ms (used for search and salary inputs). */
export function useDebouncedValue<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
