export const DAY_MS = 86_400_000;

export function daysAgo(now: Date, days: number) {
  return new Date(now.getTime() - days * DAY_MS).toISOString();
}
