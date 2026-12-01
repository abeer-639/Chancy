import type { JobField } from "@/config/fields";
import { JOBS_PAGE_SIZE } from "@/lib/constants";
import { uid } from "@/lib/id";
import type { Job } from "@/types";
import type { ServiceContext } from "./context";
import { ServiceError } from "./errors";
import { simulate } from "./simulate";

export interface JobFilters {
  query?: string;
  field?: JobField | "all";
  minSalary?: number;
  maxSalary?: number;
  /** Only jobs for beginners (the startups page). */
  beginnerOnly?: boolean;
}

export interface JobPage {
  items: Job[];
  total: number;
  hasMore: boolean;
}

export type NewJobInput = Omit<Job, "id" | "createdAt" | "status" | "companyId">;

const byNewest = (a: Job, b: Job) => b.createdAt.localeCompare(a.createdAt);

export function createJobsService({ getState, dispatch }: ServiceContext) {
  return {
    /** Open jobs only, newest first, paginated (4 per page by default). */
    list(filters: JobFilters = {}, page = 1, pageSize = JOBS_PAGE_SIZE) {
      return simulate<JobPage>(() => {
        const query = filters.query?.trim().toLowerCase();
        const matches = getState()
          .jobs.filter((job) => {
            if (job.status !== "open") return false;
            if (filters.beginnerOnly && !job.isBeginnerFriendly) return false;
            if (query && !`${job.title} ${job.companyName}`.toLowerCase().includes(query)) return false;
            if (filters.field && filters.field !== "all" && job.field !== filters.field) return false;
            if (filters.minSalary !== undefined && job.salary.max < filters.minSalary) return false;
            if (filters.maxSalary !== undefined && job.salary.min > filters.maxSalary) return false;
            return true;
          })
          .sort(byNewest);
        const end = page * pageSize;
        return { items: matches.slice(0, end), total: matches.length, hasMore: end < matches.length };
      });
    },

    getById(id: string) {
      return simulate(() => {
        const job = getState().jobs.find((j) => j.id === id);
        if (!job) throw new ServiceError("not_found");
        return job;
      });
    },

    listByCompany(companyId: string) {
      return simulate(() => getState().jobs.filter((j) => j.companyId === companyId).sort(byNewest));
    },

    create(companyId: string, input: NewJobInput) {
      return simulate(() => {
        const job: Job = {
          ...input,
          id: uid("j"),
          companyId,
          status: "open",
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: "ADD_JOB", job });
        return job;
      });
    },

    update(id: string, patch: Partial<NewJobInput>) {
      return simulate(() => {
        if (!getState().jobs.some((j) => j.id === id)) throw new ServiceError("not_found");
        dispatch({ type: "UPDATE_JOB", id, patch });
      });
    },

    setStatus(id: string, status: Job["status"]) {
      return simulate(() => {
        if (!getState().jobs.some((j) => j.id === id)) throw new ServiceError("not_found");
        dispatch({ type: "UPDATE_JOB", id, patch: { status } });
      });
    },

    remove(id: string) {
      return simulate(() => {
        if (!getState().jobs.some((j) => j.id === id)) throw new ServiceError("not_found");
        dispatch({ type: "DELETE_JOB", id });
      });
    },
  };
}
