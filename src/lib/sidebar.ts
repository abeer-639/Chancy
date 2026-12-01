"use client";

import { useSyncExternalStore } from "react";

const KEY = "chancy:sidebar";
const EVENT = "chancy:sidebar-change";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(KEY) !== "closed";
  } catch {
    return true;
  }
}

/** Desktop sidebar visibility (open by default). The choice is remembered in localStorage. */
export function useSidebarOpen() {
  return useSyncExternalStore(subscribe, getSnapshot, () => true);
}

export function setSidebarOpen(open: boolean) {
  try {
    localStorage.setItem(KEY, open ? "open" : "closed");
  } catch {
    // Storage blocked: the sidebar state just is not remembered.
  }
  window.dispatchEvent(new Event(EVENT));
}
