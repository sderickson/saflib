import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { CronRequestBody, CronResponseBody } from "@saflib/cron-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { CRON_JOBS_KEY, getClient } from "#internal/client.ts";

/** Turn a cron job on or off, then refresh the job list. */
export function useUpdateCronJobSettings() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<CronResponseBody["updateCronJobSettings"][200], TanstackError, CronRequestBody["updateCronJobSettings"]>({
    mutationFn: (body) => handleClientMethod(client.PUT("/cron/jobs/settings", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CRON_JOBS_KEY }),
  });
}
