import { useState } from "react";

/**
 * Returns true once `open` has been true at least once. Cards use it to mount their edit/delete dialogs on first
 * use instead of mounting every dialog in every card, while keeping the dialog mounted afterwards so its close
 * animation still plays.
 */
export function useMountedOnOpen(open: boolean) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  return mounted;
}
