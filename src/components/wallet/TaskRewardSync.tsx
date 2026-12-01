"use client";

import { useEffect } from "react";
import { TASKS } from "@/data/tasks";
import { useTaskProgress } from "@/lib/task-progress";
import { useCurrentUser, useServices } from "@/store/AppStoreProvider";

/**
 * Pays the reward of every task the seeker has submitted into the wallet. It runs for the whole signed-in area, so a
 * task submitted on /tasks is paid right away, and tasks submitted before the wallet existed are paid once too.
 * The reducer pays each task only once, so running this again is harmless.
 */
export function TaskRewardSync() {
  const user = useCurrentUser();
  const services = useServices();
  const { progress } = useTaskProgress(user?.id ?? "");
  const isSeeker = user?.role === "seeker";
  const userId = user?.id;
  const walletLog = user?.wallet?.log;

  useEffect(() => {
    if (!isSeeker || !userId) return;
    const paid = new Set((walletLog ?? []).filter((e) => e.kind === "task").map((e) => e.taskId));
    for (const [taskId, status] of Object.entries(progress)) {
      if (status !== "submitted" || paid.has(taskId)) continue;
      const task = TASKS.find((item) => item.id === taskId);
      if (task) services.wallet.creditTask(userId, task.id, task.reward);
    }
  }, [isSeeker, userId, walletLog, progress, services]);

  return null;
}
