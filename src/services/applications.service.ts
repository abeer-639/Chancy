import { uid } from "@/lib/id";
import type { Application, ApplicationStatus, Job, User } from "@/types";
import type { ServiceContext } from "./context";
import { ServiceError } from "./errors";
import { simulate } from "./simulate";

export interface NewApplicationInput {
  jobId: string;
  seekerId: string;
  answers: string[];
  cvName: string;
}

export interface SeekerApplicationRow {
  application: Application;
  job: Job | undefined;
}

export interface CompanyApplicationRow {
  application: Application;
  job: Job;
  seeker: User | undefined;
}

export interface CompanyApplicationFilters {
  status?: ApplicationStatus | "all";
  jobId?: string | "all";
}

const byNewest = (a: Application, b: Application) => b.createdAt.localeCompare(a.createdAt);

export function createApplicationsService({ getState, dispatch }: ServiceContext) {
  return {
    listForSeeker(seekerId: string) {
      return simulate<SeekerApplicationRow[]>(() => {
        const state = getState();
        return state.applications
          .filter((a) => a.seekerId === seekerId)
          .sort(byNewest)
          .map((application) => ({ application, job: state.jobs.find((j) => j.id === application.jobId) }));
      });
    },

    listForCompany(companyId: string, filters: CompanyApplicationFilters = {}) {
      return simulate<CompanyApplicationRow[]>(() => {
        const state = getState();
        const rows: CompanyApplicationRow[] = [];
        for (const application of [...state.applications].sort(byNewest)) {
          const job = state.jobs.find((j) => j.id === application.jobId);
          if (!job || job.companyId !== companyId) continue;
          if (filters.status && filters.status !== "all" && application.status !== filters.status) continue;
          if (filters.jobId && filters.jobId !== "all" && application.jobId !== filters.jobId) continue;
          rows.push({ application, job, seeker: state.users.find((u) => u.id === application.seekerId) });
        }
        return rows;
      });
    },

    /** Checks: job open, beginner-only rule, no duplicate, enough points. Costs 1 point. */
    create(input: NewApplicationInput) {
      return simulate(() => {
        const state = getState();
        const job = state.jobs.find((j) => j.id === input.jobId);
        const seeker = state.users.find((u) => u.id === input.seekerId);
        if (!job || !seeker) throw new ServiceError("not_found");
        if (seeker.role !== "seeker") throw new ServiceError("forbidden");
        if (job.status !== "open") throw new ServiceError("job_closed");
        if (job.isBeginnerFriendly && !seeker.isBeginner) throw new ServiceError("beginner_only");
        if (state.applications.some((a) => a.jobId === job.id && a.seekerId === seeker.id)) {
          throw new ServiceError("duplicate_application");
        }
        if (!seeker.points || seeker.points.balance < 1) throw new ServiceError("no_points");

        const now = new Date().toISOString();
        const application: Application = {
          id: uid("a"),
          jobId: job.id,
          seekerId: seeker.id,
          answers: input.answers,
          cvName: input.cvName,
          status: "pending",
          createdAt: now,
          updatedAt: now,
        };
        dispatch({ type: "SUBMIT_APPLICATION", application, logId: uid("pl"), notificationId: uid("n"), now });
        return application;
      });
    },

    /** Editing is free and only allowed while the status is "pending". */
    update(id: string, patch: { answers?: string[]; cvName?: string }) {
      return simulate(() => {
        const application = getState().applications.find((a) => a.id === id);
        if (!application) throw new ServiceError("not_found");
        if (application.status !== "pending") throw new ServiceError("not_pending");
        dispatch({ type: "UPDATE_APPLICATION", id, patch, now: new Date().toISOString() });
      });
    },

    /** Deleting never refunds the point. */
    remove(id: string) {
      return simulate(() => {
        if (!getState().applications.some((a) => a.id === id)) throw new ServiceError("not_found");
        dispatch({ type: "DELETE_APPLICATION", id });
      });
    },

    setStatus(id: string, status: ApplicationStatus) {
      return simulate(() => {
        if (!getState().applications.some((a) => a.id === id)) throw new ServiceError("not_found");
        dispatch({
          type: "SET_APPLICATION_STATUS",
          id,
          status,
          notificationId: uid("n"),
          now: new Date().toISOString(),
        });
      });
    },
  };
}
