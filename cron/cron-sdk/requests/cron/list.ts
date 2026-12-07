import { useQuery } from "@tanstack/vue-query";
import type { CronResponseBody } from "@saflib/cron-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { CRON_JOBS_KEY, getClient } from "#internal/client.ts";

/** Every cron job the service knows, with its settings and last run. */
export function useListCronJobs() {
  const client = getClient();
  return useQuery<CronResponseBody["listCronJobs"][200], TanstackError>({
    queryKey: CRON_JOBS_KEY,
    queryFn: () => handleClientMethod(client.GET("/cron/jobs", {})),
  });
}
