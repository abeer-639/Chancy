import type { User } from "@/types";

export function getDisplayName(user: User) {
  if (user.role === "company") return user.companyName ?? user.email;
  return [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
}
