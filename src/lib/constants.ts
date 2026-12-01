export const MONTHLY_POINTS = 5;
export const MAX_QUESTIONS = 6;
export const JOBS_PAGE_SIZE = 4;
export const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const CV_MIME_TYPE = "application/pdf";
export const SUBSCRIPTION_PRICE_USD = 29;
export const NETWORK_DELAY_MS = { min: 400, max: 900 } as const;
export const NOTIFICATIONS_LIMIT = 20;

// Wallet: task rewards are paid in USD; every 1 USD can become 10 application points, or be withdrawn from 10 USD.
export const POINTS_PER_USD = 10;
export const MIN_WITHDRAWAL_USD = 10;

export const ROLE_COOKIE = "role";
export const LOCALES = ["ar", "en"] as const;
export const DEFAULT_LOCALE = "ar";
export const LOCALE_COOKIE = "locale";
// v2: light is the default theme; the key was bumped so an old "dark" value saved during testing does not override it.
export const THEME_STORAGE_KEY = "chancy:theme:v2";

export const STORAGE_KEY = "chancy:data";
export const SCHEMA_VERSION = 1;
