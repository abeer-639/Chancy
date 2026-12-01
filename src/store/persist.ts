import { SCHEMA_VERSION, STORAGE_KEY } from "@/lib/constants";
import type { PersistedState } from "./types";

interface Envelope {
  version: number;
  data: PersistedState;
}

export function loadPersisted(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Envelope;
    return parsed.version === SCHEMA_VERSION ? parsed.data : null;
  } catch {
    return null;
  }
}

export function savePersisted(data: PersistedState) {
  try {
    const envelope: Envelope = { version: SCHEMA_VERSION, data };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Storage can be full or blocked; the demo keeps working in memory.
  }
}
