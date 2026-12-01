export type ServiceErrorCode =
  | "network"
  | "invalid_credentials"
  | "email_taken"
  | "no_points"
  | "duplicate_application"
  | "job_closed"
  | "beginner_only"
  | "not_pending"
  | "not_found"
  | "forbidden"
  | "invalid_discount"
  | "invalid_file_type"
  | "file_too_large"
  | "already_reviewed"
  | "insufficient_balance"
  | "below_minimum";

/** The UI maps `code` to a translated message under `errors.<code>`. */
export class ServiceError extends Error {
  readonly code: ServiceErrorCode;

  constructor(code: ServiceErrorCode) {
    super(code);
    this.name = "ServiceError";
    this.code = code;
  }
}

export function getErrorCode(error: unknown): ServiceErrorCode {
  return error instanceof ServiceError ? error.code : "network";
}
