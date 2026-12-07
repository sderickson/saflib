/** What the log lists are filtered by. */
export interface AdminLogFilters {
  level?: "error" | "warn" | "info";
  q?: string;
  request_id?: string;
  /** Lines from one request, job delivery, cron tick or process. */
  context_id?: string;
  /** Lines by one user. */
  user_id?: string;
}

/** How often a log view polls while it's live. */
export const LIVE_POLL_MS = 5000;

/** The filters as the routes' query parameters, leaving out empty ones. */
export function logQuery(f: AdminLogFilters) {
  return {
    ...(f.level ? { level: f.level } : {}),
    ...(f.q ? { q: f.q } : {}),
    ...(f.request_id ? { request_id: f.request_id } : {}),
    ...(f.context_id ? { context_id: f.context_id } : {}),
    ...(f.user_id ? { user_id: f.user_id } : {}),
  };
}

