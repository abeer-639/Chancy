// Demo catalog for the "Chancy tasks" page. Titles and descriptions live in messages/ar.json under tasks.items.<id>.

export const TASK_CATEGORIES = ["interaction", "rating", "design", "video", "writing", "translation"] as const;
export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export type TaskPlatform = "facebook" | "instagram" | "x";

export interface ChancyTask {
  id: string;
  category: TaskCategory;
  platform?: TaskPlatform;
  /** Demo reward in USD. */
  reward: number;
  minutes: number;
}

export const TASKS: ChancyTask[] = [
  { id: "t1", category: "interaction", platform: "facebook", reward: 1, minutes: 5 },
  { id: "t2", category: "interaction", platform: "instagram", reward: 1, minutes: 5 },
  { id: "t3", category: "interaction", platform: "x", reward: 1, minutes: 5 },
  { id: "t4", category: "rating", platform: "facebook", reward: 2, minutes: 10 },
  { id: "t5", category: "design", reward: 15, minutes: 60 },
  { id: "t6", category: "video", reward: 20, minutes: 90 },
  { id: "t7", category: "writing", reward: 8, minutes: 30 },
  { id: "t8", category: "translation", reward: 5, minutes: 20 },
];
