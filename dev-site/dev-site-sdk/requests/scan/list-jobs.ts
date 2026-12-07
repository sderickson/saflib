import { useQuery } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";
import { SCAN_JOBS_KEY } from "#internal/query-keys.ts";

export type ScanJob =
  DevSiteResponseBody["listScanJobs"][200]["scan_jobs"][number];

/** Poll fast while a scan is active so the bar moves; slowly otherwise. */
const ACTIVE_POLL_MS = 500;
const IDLE_POLL_MS = 3000;

export function isActiveScanJob(job: ScanJob): boolean {
  return job.status === "queued" || job.status === "running";
}

/**
 * Scan jobs, newest first. Every subscriber shares one poll; it speeds up
 * while any job is queued or running.
 */
export function useScanJobs(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listScanJobs"][200], TanstackError>({
    queryKey: SCAN_JOBS_KEY,
    queryFn: () => handleClientMethod(client.GET("/api/scan/jobs")),
    refetchInterval: (query) =>
      query.state.data?.scan_jobs.some(isActiveScanJob)
        ? ACTIVE_POLL_MS
        : IDLE_POLL_MS,
  });
}
