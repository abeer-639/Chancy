import { NETWORK_DELAY_MS } from "@/lib/constants";
import { ServiceError } from "./errors";

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Add `?simulateError=1` to any page URL to make every request fail. */
function shouldFail() {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("simulateError") === "1";
}

/**
 * Fake network layer. Waits 400-900ms, optionally fails, then runs `work`.
 * Replace the body of the services with real fetch calls later; callers stay the same.
 */
export async function simulate<T>(work: () => T): Promise<T> {
  const { min, max } = NETWORK_DELAY_MS;
  await sleep(min + Math.random() * (max - min));
  if (shouldFail()) throw new ServiceError("network");
  return work();
}
