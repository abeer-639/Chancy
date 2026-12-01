import type { Job, User } from "@/types";

/** Beginner-only jobs are shown locked to seekers who have experience. */
export function isJobLocked(job: Job, user: User | null) {
  return !!user && user.role === "seeker" && !user.isBeginner && job.isBeginnerFriendly;
}
