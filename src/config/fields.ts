// Labels come from the dictionaries (messages/*.json) under `fields.<key>`.
export const JOB_FIELDS = [
  "tech",
  "design",
  "marketing",
  "finance",
  "sales",
  "hr",
] as const;

export type JobField = (typeof JOB_FIELDS)[number];
