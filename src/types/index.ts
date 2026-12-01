import type { JobField } from "@/config/fields";

export type Role = "seeker" | "company";
export type Locale = "ar" | "en";
export type ApplicationStatus = "pending" | "shortlisted" | "rejected";

export interface SalaryRange {
  min: number;
  max: number;
  currency: "USD";
}

export interface SeekerProfile {
  bio?: string;
  skills: string[];
  links: { linkedin?: string; github?: string; portfolio?: string };
  defaultCvName?: string;
}

export interface CompanyProfile {
  description?: string;
  website?: string;
  size?: string;
  location?: string;
  subscriptionActive: boolean;
}

export interface PointsLogEntry {
  id: string;
  delta: number;
  reason: "apply" | "renewal" | "wallet";
  at: string; // ISO date
  jobId?: string;
}

export type WithdrawMethod = "shamcash" | "syriatel" | "alharam" | "alfouad" | "shakhashiro";

export interface WalletEntry {
  id: string;
  kind: "task" | "points" | "withdrawal";
  /** Signed whole USD: positive for a reward, negative when money leaves the wallet. */
  amount: number;
  at: string; // ISO date
  taskId?: string;
  /** Application points added (kind "points"). */
  points?: number;
  method?: WithdrawMethod;
  /** Phone (and recipient name for transfer offices) given for a withdrawal. */
  account?: string;
}

export interface Wallet {
  balance: number;
  log: WalletEntry[];
}

export interface User {
  id: string;
  role: Role;
  email: string;
  /** Demo only. Never store real passwords like this. */
  password: string;
  field: JobField;
  avatarUrl?: string;
  // seeker
  firstName?: string;
  lastName?: string;
  isBeginner?: boolean;
  points?: { balance: number; periodKey: string; log: PointsLogEntry[] };
  seekerProfile?: SeekerProfile;
  /** Task rewards in whole USD. Missing on accounts created before the wallet existed (treated as empty). */
  wallet?: Wallet;
  // company
  companyName?: string;
  companyProfile?: CompanyProfile;
}

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  field: JobField;
  salary: SalaryRange;
  description: string;
  requirements: string[];
  imageUrl?: string;
  isBeginnerFriendly: boolean;
  discountCode?: string;
  questions: string[]; // max MAX_QUESTIONS
  status: "open" | "closed";
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  seekerId: string;
  answers: string[];
  cvName: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  kind: "job" | "application";
  targetId: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  kind: "status-changed" | "points-renewed" | "new-application";
  read: boolean;
  createdAt: string;
  meta?: Record<string, string>;
}

export interface DiscountCode {
  code: string;
  percentOff: number;
}

export interface SiteReview {
  id: string;
  userId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: string;
}
