import type { Job, User } from "@/types";

export function isJobLocked(job: Job, user: User | null) {
  return !!user && user.role === "seeker" && !user.isBeginner && job.isBeginnerFriendly;
}
