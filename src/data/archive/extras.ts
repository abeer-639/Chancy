import type { AppNotification, DiscountCode, Favorite, SiteReview } from "@/types";
import { daysAgo } from "./helpers";

export function createFavorites(): Favorite[] {
  return [
    { id: "f1", userId: "u-layla", kind: "job", targetId: "j3" },
    { id: "f2", userId: "u-layla", kind: "job", targetId: "j8" },
    { id: "f3", userId: "u-nova", kind: "application", targetId: "a5" },
  ];
}

export function createNotifications(now: Date): AppNotification[] {
  return [
    { id: "n1", userId: "u-layla", kind: "status-changed", read: false, createdAt: daysAgo(now, 1), meta: { job: "محاسب مالي", status: "shortlisted" } },
    { id: "n2", userId: "u-nova", kind: "new-application", read: false, createdAt: daysAgo(now, 1), meta: { job: "متدرّب تطوير ويب" } },
    { id: "n3", userId: "u-nova", kind: "new-application", read: true, createdAt: daysAgo(now, 4), meta: { job: "مطوّر واجهات React" } },
  ];
}

export const DISCOUNT_CODES: DiscountCode[] = [
  { code: "STARTUP20", percentOff: 20 },
  { code: "WELCOME10", percentOff: 10 },
];

export function createReviews(): SiteReview[] {
  return [];
}
