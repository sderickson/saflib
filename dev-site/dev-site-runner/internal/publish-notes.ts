import type { JobSummary } from "./runner.ts";

/**
 * Saves a job's review notes as its branch's narrative on the dev site.
 * Returns what's wrong with them when they don't parse; throws when it's
 * something the agent can't fix.
 */
export const publishNotes =
  (siteUrl: string) =>
  async (job: Pick<JobSummary, "target" | "branch">, markdown: string): Promise<string | null> => {
    // The dev site is saflib's own, so there it's the default repository.
    const repo = job.target === "saflib" ? {} : { repo: `@${job.target}` };
    const response = await fetch(`${siteUrl}/api/review/narrative`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...repo, head: job.branch, markdown }),
      signal: AbortSignal.timeout(60_000),
    }).catch(() => {
      throw new Error("Couldn't publish the review notes: the dev site isn't answering.");
    });
    if (response.ok) return null;
    const { message, code } = (await response.json().catch(() => ({}))) as { message?: string; code?: string };
    if (code === "NARRATIVE_PROBLEMS") return String(message);
    throw new Error(`Couldn't publish the review notes: ${message ?? `HTTP ${response.status}`}`);
  };
