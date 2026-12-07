import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { JobsServiceResponseBody } from "@saflib/jobs-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { JOBS_KEY, getClient } from "#internal/client.ts";

/** Cancel a pending, retrying or dead job (the mutation takes its id), then refresh every jobs query. */
export function useCancelJob() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<JobsServiceResponseBody["cancelJob"][200], TanstackError, string>({
    mutationFn: (id) => handleClientMethod(client.POST("/jobs/{id}/cancel", { params: { path: { id } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: JOBS_KEY }),
  });
}
