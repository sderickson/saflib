import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { JobsServiceRequestBody, JobsServiceResponseBody } from "@saflib/jobs-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { JOBS_KEY, getClient } from "#internal/client.ts";

/** Cancel every job in a request chain, then refresh every jobs query. */
export function useCancelJobsByOriginalRequest() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<JobsServiceResponseBody["cancelJobsByOriginalRequest"][200], TanstackError, JobsServiceRequestBody["cancelJobsByOriginalRequest"]>({
    mutationFn: (body) => handleClientMethod(client.POST("/jobs/cancel-by-original-request", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: JOBS_KEY }),
  });
}
