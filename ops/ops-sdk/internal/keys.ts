import type { useQueryClient } from "@tanstack/vue-query";

/** The ops tokens list's key; creating or revoking a token invalidates it. */
export const OPS_TOKENS_KEY = ["ops", "tokens"] as const;

/** The prefix of the issue queries' keys; triaging an issue invalidates them. */
export const ISSUES_KEY = ["ops", "issues"] as const;

/** The prefix of the alert queries' keys; acknowledging or resolving an alert invalidates them. */
export const ALERTS_KEY = ["ops", "alerts"] as const;

/** Invalidates what triaging an issue changes: the issue lists and the digest's counts. */
export function invalidateIssues(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: ISSUES_KEY });
  void queryClient.invalidateQueries({ queryKey: ["ops", "digest"] });
}

/** Invalidates what acknowledging findings or removing a scan changes. */
export function invalidateSecurityScans(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: ["ops", "security-scans"] });
  // The Overview's Security scans row and the sidebar badges.
  void queryClient.invalidateQueries({ queryKey: ["ops", "digest"] });
}

